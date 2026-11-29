import { Readable } from 'node:stream'
import sql from '@/lib/db'
import { priceFactor } from '@/lib/server/commerce'
import { getViewer } from '@/lib/server/viewer'
import { entityId } from '@/lib/server/input'

type ExportRow = { code: string; brand: string; name: string; category: string; cost: string }

function csvField(value: string) {
    return /[;"\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value
}

export async function GET(request: Request) {
    const filters = new URL(request.url).searchParams
    const categories = entityId.array().max(100).safeParse(filters.getAll('category'))
    if (!categories.success) return new Response('Некорректная категория', { status: 400 })
    const text = (filters.get('text') ?? filters.get('q') ?? '').trim()
    if (text.length > 1000) return new Response('Некорректный запрос', { status: 400 })
    const viewer = await getViewer()
    const categoryClause = categories.data.length
        ? sql`AND p.category_id = ANY(${categories.data}::integer[])`
        : sql``
    const textClause = text ? sql`AND p.fts_vector @@ plainto_tsquery('russian', ${text})` : sql``
    const order = text ? sql`ts_rank_cd(p.fts_vector, plainto_tsquery('russian', ${text})) DESC, p.id` : sql`p.name, p.id`
    const rows = sql<ExportRow[]>`
        SELECT p.code, b.name AS brand, p.name, pc.name AS category,
            (p.price * ${priceFactor(viewer?.id ?? null)})::text AS cost
        FROM product p JOIN brand b ON b.id = p.brand_id JOIN productcategory pc ON pc.id = p.category_id
        WHERE TRUE ${categoryClause} ${textClause} ORDER BY ${order}
    `.cursor(100)

    async function* stream() {
        yield Buffer.from('\uFEFFкод;бренд;название;категория;стоимость\r\n')
        for await (const batch of rows) {
            for (const { code, brand, name, category, cost } of batch)
                yield Buffer.from([code, brand, name, category, cost].map(csvField).join(';') + '\r\n')
        }
    }

    return new Response(Readable.toWeb(Readable.from(stream())) as ReadableStream<Uint8Array>, {
        headers: {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="products_${new Date().toISOString().slice(0, 16)}.csv"`,
            'Cache-Control': 'private, no-store',
        },
    })
}
