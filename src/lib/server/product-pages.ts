import 'server-only'

import sql from '@/lib/db'
import type { ProductPage } from '@/components/product/product-pagination'

const pageSize = 24

export async function getProductPage(page: number, category?: number): Promise<ProductPage | null> {
    const [total] = category === undefined
        ? await sql<{ count: number }[]>`SELECT count(*)::integer AS count FROM product`
        : await sql<{ count: number }[]>`
            SELECT (SELECT count(*)::integer FROM product WHERE category_id = ${category}) AS count
            FROM productcategory WHERE id = ${category}
        `

    if (!total) return null
    const totalPages = Math.max(1, Math.ceil(total.count / pageSize))
    if (page > totalPages) return null

    const products = await sql<ProductPage['products']>`
        SELECT items.id, items.name, items.price, cover.file AS image
        FROM (
            SELECT id, name, price
            FROM product
            ${category === undefined ? sql`` : sql`WHERE category_id = ${category}`}
            ORDER BY name, id
            LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}
        ) AS items
        LEFT JOIN LATERAL (
            SELECT file
            FROM productimage
            WHERE product_id = items.id
            ORDER BY seq, id
            LIMIT 1
        ) AS cover ON true
        ORDER BY items.name, items.id
    `

    return { products: [...products], totalPages }
}
