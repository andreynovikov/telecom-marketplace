'use server'

import { saveCatalog, removeCatalog } from '@/lib/server/catalog'
import { requireAdmin } from '@/lib/server/viewer'
import { entityId, errorMessage } from '@/lib/server/input'

import type { Category, EntityId, Product, ProductImage, ProductListItem, QueryFilter } from '@/lib/domain'

import { revalidatePath, updateTag } from 'next/cache'

import sql, { and, comma } from '@/lib/db'

export async function getProducts(filters: QueryFilter[] | null = null) {
    const select = [
        sql`id`,
        sql`code`,
        sql`name`,
        sql`brand_id`,
        sql`category_id`,
        sql`description`,
        sql`price`,
        sql`stock`,
        sql`add_watermark`,
    ]
    const from = [sql`product`]
    const where = []
    let order = sql`product.name, product.id`

    if (filters !== null) {
        for (const filter of filters)
            if (filter.field === 'text') {
                select.push(sql`ts_rank_cd(product.fts_vector, query) AS rank`)
                from.push(sql`plainto_tsquery('russian', ${typeof filter.value === 'string' ? filter.value.slice(0, 1000) : ''}) AS query`)
                where.push(sql`product.fts_vector @@ query`)
                order = sql`rank DESC`
            } else if (filter.field === 'category_id') {
                const ids = (Array.isArray(filter.value) ? filter.value : [filter.value]).map(value => entityId.parse(value))
                where.push(sql`product.category_id = ANY(${ids}::integer[])`)
            }
    }

    const products = await sql<ProductListItem[]>`
        SELECT ${comma(select)} FROM ${comma(from)}
        ${where.length > 0 ? sql`
        WHERE ${and(where)}
        ` : sql``}
        ORDER BY ${order}
    `

    return products
}

export async function getProduct(productId: EntityId) {
    const product = await sql<Product[]>`
        SELECT
            id,
            code,
            name,
            brand_id AS brand,
            category_id AS category,
            description,
            price,
            stock,
            add_watermark
        FROM product
        WHERE id = ${productId}
    `
    return product[0]
}

export async function getRelatedProducts(product: Product) {
    const related: Product[] = []

    let categoryId = product.category
    while (related.length < 4) {
        const products = await sql<Product[]>`
            SELECT
                id,
                code,
                name,
                brand_id AS brand,
                category_id AS category,
                description,
                price,
                stock,
                add_watermark
            FROM product
            WHERE
                id != ${product.id} AND
                category_id = ${categoryId}
            ORDER BY random()
            LIMIT ${4 - related.length}
        `
        related.push(...products)
        const category = (await sql<Pick<Category, "id"> & { parent_id: number | null }[]>`
            SELECT
                id,
                parent_id
            FROM productcategory
            WHERE id = ${categoryId}
        `)[0]
        if (category.parent_id === null)
            break
        categoryId = category.parent_id
    }
    if (related.length < 4) {
        const ids = [product.id, ...related.map(product => product.id)]
        const products = await sql<Product[]>`
            SELECT
                id,
                code,
                name,
                brand_id AS brand,
                category_id AS category,
                description,
                price,
                stock,
                add_watermark
            FROM product
            WHERE
                id != ALL(${ids})
            ORDER BY random()
            LIMIT ${4 - related.length}
        `
        related.push(...products)
    }

    return related
}

export async function getProductImages(productId: EntityId) {
    const images = (await sql<Omit<ProductImage, "src">[]>`
        SELECT id, file, width, height
        FROM productimage
        WHERE product_id = ${productId}
        ORDER BY seq
    `).map(image => ({
        ...image,
        src: `/products/${productId}/${image.file}`
    }))
    return images
}

export async function revalidateImages(productId: EntityId) {
    updateTag(`products__images__${productId}`)
    revalidatePath(`/product/${productId}`, 'page')
}

export async function createProduct(_currentState: unknown, formData: FormData): Promise<Partial<Product> & { error?: string }> {
    try {
        await requireAdmin()
        const result = await saveCatalog('product', formData)
        updateTag('products')
        revalidatePath('/', 'layout')
        return result
    } catch (error) {
        return { error: errorMessage(error) }
    }
}

export async function updateProduct(productId: EntityId, _currentState: unknown, formData: FormData): Promise<Partial<Product> & { error?: string }> {
    try {
        await requireAdmin()
        const result = await saveCatalog('product', formData, entityId.parse(productId))
        updateTag('products')
        revalidatePath('/', 'layout')
        return result
    } catch (error) {
        return { error: errorMessage(error) }
    }
}

export async function deleteProduct(productId: EntityId) {
    try {
        await requireAdmin()
        const result = await removeCatalog('product', entityId.parse(productId))
        updateTag('products')
        revalidatePath('/', 'layout')
        return result
    } catch (error) {
        return { error: errorMessage(error) }
    }
}
