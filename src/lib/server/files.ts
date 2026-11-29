import 'server-only'

import { randomUUID } from 'node:crypto'
import { createReadStream, createWriteStream } from 'node:fs'
import { mkdir, realpath, rename, rm, stat, unlink } from 'node:fs/promises'
import { basename, extname, isAbsolute, join, relative, resolve } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import Busboy from 'busboy'
import sharp from 'sharp'
import { z } from 'zod'
import type { Sql, TransactionSql } from 'postgres'
import sql from '@/lib/db'
import { entityId, RequestError } from './input'

const storage = {
    products: { table: 'productimage', key: 'product_id', entity: 'product' },
    services: { table: 'servicefile', key: 'service_id', entity: 'service' },
    users: { table: 'userfile', key: 'user_id', entity: 'user' },
} as const

export type FileScope = keyof typeof storage
export type PublicFileScope = Exclude<FileScope, 'users'>

const types: Record<string, string> = {
    '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
    '.gif': 'image/gif', '.webp': 'image/webp', '.avif': 'image/avif',
    '.pdf': 'application/pdf',
}

function directory(scope: FileScope, id: number) {
    const root = scope === 'products' ? process.env.MEDIA_FOLDER : process.env.FILES_FOLDER
    if (!root || !isAbsolute(root)) throw new Error('Configure absolute MEDIA_FOLDER and FILES_FOLDER paths')
    return join(root, scope, String(id))
}

function safeName(value: string) {
    return value && value === basename(value) && value !== '.' && value !== '..' && !/[\\/\u0000-\u001f]/.test(value)
}

function maxBytes() {
    return z.coerce.number().int().positive().max(2147483647).parse(process.env.MAX_UPLOAD_BYTES ?? 25 * 1024 * 1024)
}

async function stageMultipart(request: Request, stagingFile: string) {
    const contentType = request.headers.get('content-type') ?? ''
    const limit = maxBytes()
    const length = Number(request.headers.get('content-length'))
    if (length > limit + 32768) throw new RequestError('Файл слишком большой', 413)
    if (!request.body || !contentType.startsWith('multipart/form-data;'))
        throw new RequestError('Требуется файл')

    let parser
    try {
        parser = Busboy({
            headers: { 'content-type': contentType },
            defParamCharset: 'utf8',
            limits: { files: 1, fileSize: limit, fields: 1, fieldSize: 128, parts: 2 },
        })
    } catch {
        throw new RequestError('Некорректная форма загрузки')
    }

    let previous: number | undefined
    let upload: Promise<void> | undefined
    let name = ''
    let failure: RequestError | undefined
    parser.on('file', (field, stream, info) => {
        if (field !== 'file' || !info.filename) {
            failure = new RequestError('Требуется файл')
            stream.resume()
            return
        }
        name = info.filename.replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 255)
        stream.on('limit', () => { failure = new RequestError('Файл слишком большой', 413) })
        upload = pipeline(stream, createWriteStream(stagingFile, { flags: 'wx', mode: 0o640 }))
        void upload.catch(error => parser.destroy(error))
    })
    parser.on('field', (key, value) => {
        const result = entityId.safeParse(value)
        if (key !== 'previous' || !result.success) failure = new RequestError('Неверный идентификатор файла')
        else previous = result.data
    })
    parser.on('filesLimit', () => { failure = new RequestError('Загрузите один файл') })
    parser.on('fieldsLimit', () => { failure = new RequestError('Некорректная форма загрузки') })
    await pipeline(Readable.fromWeb(request.body as import('node:stream/web').ReadableStream), parser)
    await upload
    if (failure) throw failure
    if (!upload || !name || !(await stat(stagingFile)).size) throw new RequestError('Требуется файл')
    return { name, previous }
}

async function parent(connection: Sql | TransactionSql, scope: FileScope, id: number) {
    const table = storage[scope].entity
    const [row] = await connection<{ add_watermark?: boolean }[]>`
        SELECT ${scope === 'products' ? connection`add_watermark` : connection`id`}
        FROM ${connection(table)} WHERE id = ${id} FOR UPDATE
    `
    if (!row) throw new RequestError('Запись не найдена', 404)
    return row
}

interface StoredFile {
    id: number
    file: string
    name?: string
    size?: number
    width?: number
    height?: number
    seq?: number
}

function serialise(scope: FileScope, id: number, row: StoredFile) {
    return { ...row, src: `${scope === 'products' ? '/' : ''}${scope}/${id}/${row.file}` }
}

export async function listFiles(scope: PublicFileScope, id: number, connection: Sql | TransactionSql = sql) {
    const { table, key } = storage[scope]
    const rows = await connection<StoredFile[]>`
        SELECT * FROM ${connection(table)} WHERE ${connection(key)} = ${id} ORDER BY seq, id
    `
    return rows.map(row => serialise(scope, id, row))
}

async function cleanupFile(folder: string, name?: string) {
    if (name && safeName(name)) {
        try {
            await unlink(join(folder, name))
        } catch (error) {
            if (!(error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT'))
                console.error('Could not remove superseded file')
        }
    }
}

async function processImage(input: string, output: string, watermark: boolean) {
    const image = sharp(input, { limitInputPixels: 40_000_000 }).rotate()
    const metadata = await image.metadata().catch(() => null)
    if (!metadata || !['jpeg', 'png'].includes(metadata.format))
        throw new RequestError('Загрузите изображение JPEG или PNG')
    const { width, height } = metadata.autoOrient
    if (watermark) {
        const font = Math.max(1, Math.round(width / 24))
        const overlay = Buffer.from(`<svg width="${width}" height="${height}">
          <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
            font-family="Open Sans, sans-serif" font-size="${font}" font-weight="600"
            fill="#fff" fill-opacity=".25" stroke="#808080" stroke-opacity=".25"
            stroke-width="${font / 20}">simarket.online</text>
        </svg>`)
        image.composite([{ input: overlay }])
    }
    const info = await image.toFormat(metadata.format as 'jpeg' | 'png').toFile(output)
    if (info.width > 32767 || info.height > 32767) throw new RequestError('Несовместимый размер изображения')
    return info
}

export async function upload(scope: FileScope, id: number, request: Request) {
    const folder = directory(scope, id)
    await mkdir(folder, { recursive: true, mode: 0o750 })
    const root = await realpath(scope === 'products' ? process.env.MEDIA_FOLDER! : process.env.FILES_FOLDER!)
    const actual = await realpath(folder)
    if (relative(root, actual) !== join(scope, String(id))) throw new RequestError('Недопустимый путь', 400)

    const token = randomUUID()
    const staging = join(actual, `.${token}.upload`)
    const converted = join(actual, `.${token}.image`)
    let published: string | undefined
    let committed = false
    try {
        const { name, previous } = await stageMultipart(request, staging)
        const { table, key } = storage[scope]
        const result = await sql.begin(async transaction => {
            const record = await parent(transaction, scope, id)
            const [old] = previous === undefined ? [] : await transaction<StoredFile[]>`
                SELECT * FROM ${transaction(table)} WHERE id = ${previous} AND ${transaction(key)} = ${id} FOR UPDATE
            `
            if (previous !== undefined && !old) throw new RequestError('Файл не найден', 404)

            const image = scope === 'products' ? await processImage(staging, converted, Boolean(record.add_watermark)) : null
            const extension = image ? (image.format === 'jpeg' ? '.jpg' : '.png') : (/^\.[a-z0-9]{1,12}$/i.test(extname(name)) ? extname(name).toLowerCase() : '')
            const file = token + extension
            await rename(image ? converted : staging, join(actual, file))
            published = file
            const values = image
                ? { file, width: image.width, height: image.height }
                : { file, name, size: (await stat(join(actual, file))).size }
            if (old) {
                const [row] = await transaction<StoredFile[]>`
                    UPDATE ${transaction(table)} SET ${transaction(values)} WHERE id = ${old.id} RETURNING *
                `
                return { row, old: old.file }
            }
            const position = scope === 'users' ? {} : {
                seq: (await transaction<{ value: number }[]>`
                    SELECT coalesce(max(seq), 0)::integer + 1 AS value
                    FROM ${transaction(table)} WHERE ${transaction(key)} = ${id}
                `)[0].value,
            }
            const [row] = await transaction<StoredFile[]>`
                INSERT INTO ${transaction(table)} ${transaction({ ...values, ...position, [key]: id })} RETURNING *
            `
            return { row, old: undefined }
        })
        committed = true
        if (result.old) {
            const { table, key } = storage[scope]
            const stillReferenced = await sql`
                SELECT id FROM ${sql(table)} WHERE ${sql(key)} = ${id} AND file = ${result.old} LIMIT 1
            `.catch(() => [true])
            if (!stillReferenced.length) await cleanupFile(actual, result.old)
        }
        return serialise(scope, id, result.row)
    } finally {
        await Promise.allSettled([rm(staging, { force: true }), rm(converted, { force: true })])
        // A connection error during COMMIT leaves the outcome uncertain. Check before unlinking.
        if (published && !committed) {
            const { table, key } = storage[scope]
            const rows = await sql`SELECT id FROM ${sql(table)} WHERE ${sql(key)} = ${id} AND file = ${published}`.catch(() => [true])
            if (!rows.length) await cleanupFile(actual, published)
        }
    }
}

export async function reorder(scope: PublicFileScope, id: number, ids: number[]) {
    const { table, key } = storage[scope]
    return sql.begin(async transaction => {
        await parent(transaction, scope, id)
        const current = await listFiles(scope, id, transaction)
        const selected = new Set(ids)
        if (selected.size !== ids.length || current.length !== ids.length || current.some(row => !selected.has(row.id)))
            throw new RequestError('Список файлов изменился')
        await transaction`
            UPDATE ${transaction(table)} AS files SET seq = positions.position
            FROM unnest(${ids}::integer[]) WITH ORDINALITY AS positions(id, position)
            WHERE files.id = positions.id AND files.${transaction(key)} = ${id}
        `
        return listFiles(scope, id, transaction)
    })
}

export async function removeFile(scope: PublicFileScope, id: number, fileId: number) {
    const folder = directory(scope, id)
    const { table, key } = storage[scope]
    const result = await sql.begin(async transaction => {
        await parent(transaction, scope, id)
        const [row] = await transaction<StoredFile[]>`
            DELETE FROM ${transaction(table)} WHERE id = ${fileId} AND ${transaction(key)} = ${id} RETURNING file
        `
        if (!row) throw new RequestError('Файл не найден', 404)
        const files = await listFiles(scope, id, transaction)
        return { files, deleted: files.some(file => file.file === row.file) ? undefined : row.file }
    })
    await cleanupFile(folder, result.deleted)
    return result.files
}

async function fileResponse(scope: FileScope, instance: number, file: string, downloadName?: string) {
    if (!safeName(file)) throw new RequestError('Файл не найден', 404)
    const root = resolve(scope === 'products' ? process.env.MEDIA_FOLDER! : process.env.FILES_FOLDER!)
    const source = join(directory(scope, instance), file)
    const target = await realpath(source).catch(() => undefined)
    if (!target || relative(await realpath(root), target) !== join(scope, String(instance), file))
        throw new RequestError('Файл не найден', 404)
    const info = await stat(target)
    if (!info.isFile()) throw new RequestError('Файл не найден', 404)
    const contentType = scope === 'users' ? 'application/octet-stream' : types[extname(file).toLowerCase()] ?? 'application/octet-stream'
    const headers = new Headers({
        'Content-Type': contentType, 'Content-Length': String(info.size), 'X-Content-Type-Options': 'nosniff',
        'Cache-Control': scope === 'users' ? 'private, no-store' : 'public, max-age=300',
    })
    if (scope !== 'products' || !contentType.startsWith('image/')) {
        headers.set('Content-Disposition', "attachment; filename*=UTF-8''" + encodeURIComponent(downloadName ?? file))
    }
    return new Response(Readable.toWeb(createReadStream(target)) as ReadableStream<Uint8Array>, { headers })
}

export async function publicFile(scope: PublicFileScope, instance: number, file: string) {
    const { table, key } = storage[scope]
    const [row] = await sql<StoredFile[]>`
        SELECT * FROM ${sql(table)} WHERE ${sql(key)} = ${instance} AND file = ${file}
    `
    if (!row) throw new RequestError('Файл не найден', 404)
    return fileResponse(scope, instance, row.file, row.name)
}

export async function privateFile(actor: { id: number; admin: boolean }, id: number) {
    const [row] = await sql<(StoredFile & { user_id: number })[]>`
        SELECT id, user_id, file, name FROM userfile WHERE id = ${id} AND (user_id = ${actor.id} OR ${actor.admin})
    `
    if (!row) throw new RequestError('Файл не найден', 404)
    return fileResponse('users', row.user_id, row.file, row.name)
}
