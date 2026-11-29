import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { listFiles, privateFile, removeFile, reorder, upload } from '@/lib/server/files'
import { entityId, errorMessage, RequestError } from '@/lib/server/input'
import { requireAdmin, requireViewer } from '@/lib/server/viewer'

type Context = { params: Promise<{ path: string[] }> }
const scopeSchema = z.enum(['products', 'services'])

function sameOrigin(request: Request) {
    const origin = request.headers.get('origin')
    const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
    const protocol = request.headers.get('x-forwarded-proto') ?? new URL(request.url).protocol.replace(':', '')
    if (!host || origin !== `${protocol}://${host}`) throw new RequestError('Доступ запрещён', 403)
}

async function handle(request: Request, { params }: Context) {
    try {
        const path = (await params).path
        if (request.method !== 'GET') sameOrigin(request)
        if (path[0] === 'users') {
            const viewer = await requireViewer()
            if (request.method === 'POST' && path.length === 1)
                return Response.json(await upload('users', viewer.id, request))
            if (request.method === 'GET' && path.length === 2)
                return await privateFile(viewer, entityId.parse(path[1]))
            throw new RequestError('Файл не найден', 404)
        }

        await requireAdmin()
        const scope = scopeSchema.parse(path[0])
        const id = entityId.parse(path[1])
        switch (request.method) {
            case 'GET':
                if (path.length === 2) return Response.json(await listFiles(scope, id))
                break
            case 'POST':
                if (path.length !== 2) break
                const uploaded = await upload(scope, id, request)
                revalidatePath('/', 'layout')
                return Response.json(uploaded)
            case 'PUT':
                if (path.length !== 2) break
                const files = await reorder(scope, id, entityId.array().max(32767).parse(await request.json()))
                revalidatePath('/', 'layout')
                return Response.json(files)
            case 'DELETE':
                if (path.length !== 3) break
                const remaining = await removeFile(scope, id, entityId.parse(path[2]))
                revalidatePath('/', 'layout')
                return Response.json(remaining)
        }
        throw new RequestError('Файл не найден', 404)
    } catch (error) {
        return Response.json({ msg: errorMessage(error) }, { status: error instanceof RequestError ? error.status : error instanceof z.ZodError || error instanceof SyntaxError ? 400 : 500 })
    }
}

export const GET = handle
export const POST = handle
export const PUT = handle
export const DELETE = handle
