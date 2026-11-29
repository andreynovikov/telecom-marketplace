import sql from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
    try {
        await sql`SELECT 1`
        return Response.json({ status: 'ok' })
    } catch {
        return Response.json({ status: 'failure' }, { status: 503 })
    }
}
