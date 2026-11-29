import type { NextRequest } from 'next/server'

import { parseProductPage } from '@/components/product/product-pagination'
import { entityId } from '@/lib/server/input'
import { getProductPage } from '@/lib/server/product-pages'

export async function GET(request: NextRequest) {
    const params = request.nextUrl.searchParams
    const pages = params.getAll('page')
    const categories = params.getAll('category')
    const page = parseProductPage(pages.length > 1 ? pages : pages[0])
    const category = entityId.optional().safeParse(categories.length > 1 ? categories : categories[0])
    if (page === null || !category.success) {
        return Response.json({ error: 'Некорректная страница или категория' }, { status: 400 })
    }

    const result = await getProductPage(page, category.data)
    if (result === null) {
        return Response.json({ error: 'Страница не найдена' }, { status: 404 })
    }

    return Response.json(result, { headers: { 'X-Robots-Tag': 'noindex' } })
}
