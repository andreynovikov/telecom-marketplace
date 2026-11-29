import { publicFile } from '@/lib/server/files'
import { entityId, RequestError } from '@/lib/server/input'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string; file: string }> }) {
    const { id, file } = await params
    const result = entityId.safeParse(id)
    if (!result.success) return new Response(null, { status: 404 })
    try {
        return await publicFile('products', result.data, file)
    } catch (error) {
        if (error instanceof RequestError) return new Response(null, { status: error.status })
        throw error
    }
}
