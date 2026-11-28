'use server'

import type { Category, EntityId, Product, ProductImage, ProductListItem, QueryFilter } from '@/lib/domain'

import { revalidatePath, updateTag } from 'next/cache'

import { auth } from '@/lib/auth'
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

    //let key = ''
    if (filters !== null) {
        for (const filter of filters)
            if (filter.field === 'text') {
                select.push(sql`ts_rank_cd(product.fts_vector, query) AS rank`)
                from.push(sql`plainto_tsquery('russian', ${filter.value}) AS query`)
                where.push(sql`product.fts_vector @@ query`)
                order = sql`rank DESC`
            } else if (Array.isArray(filter.value)) {
                const field = sql(`product.${filter.field}`)
                where.push(sql`${field} in ${sql(filter.value)}`)
            } else {
                const field = sql(`product.${filter.field}`)
                where.push(sql`${field} = ${filter.value}`)
            }
        //key = '__' + stringify(filters)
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

export async function getProductsCsvStream(filters: QueryFilter[] | null = null) {
    const url = new URL(`${process.env.NEXT_PUBLIC_API_ROOT}/products/export`)

    if (filters !== null) {
        for (const filter of filters)
            if (Array.isArray(filter.value)) {
                for (const value of filter.value)
                    url.searchParams.append(filter.field, String(value))
            } else {
                url.searchParams.append(filter.field, String(filter.value))
            }
    }

    const session = await auth()
    let headers: Record<string, string> = {}
    if (session?.user?.access_token)
        headers['Authorization'] = `Bearer ${session.user.access_token}`
    const res = await fetch(url.toString(), { headers })

    if (!res.ok) {
        // This will activate the closest `error.js` Error Boundary
        throw new Error('Failed to fetch data')
    }

    headers = {}
    for (const [header, value] of res.headers.entries())
        if (header.startsWith('content'))
            headers[header] = value

    return [headers, res.body] as const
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

export async function createProduct(_currentState: unknown, formData: FormData): Promise<Partial<Product> & { error?: unknown }> {
    const values: Record<string, FormDataEntryValue | null> = Object.fromEntries(formData.entries())
    const session = await auth()

    if (values['stock'] === '')
	values['stock'] = null

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/products`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${session?.user?.access_token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(values)
        })

        const result = await response.json()
        if (response.ok) {
            console.log(result)
            updateTag('products')
            return result
        } else {
            console.error(result.msg)
            return {
                error: result.msg
            }
        }
    } catch (error) {
        console.error("Error: " + error)
        return {
            error
        }
    }
}

export async function updateProduct(productId: EntityId, _currentState: unknown, formData: FormData): Promise<Partial<Product> & { error?: unknown }> {
    const values: Record<string, FormDataEntryValue | null> = Object.fromEntries(formData.entries())
    const session = await auth()

    if (values['stock'] === '')
	values['stock'] = null

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/products/${productId}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${session?.user?.access_token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(values)
        })

        const result = await response.json()
        if (response.ok) {
            console.log(result)
            updateTag('products')
            updateTag(`products__${productId}`)
            revalidatePath(`/product/${productId}`, 'page')
            return result
        } else {
            console.error(result.msg)
            return {
                error: result.msg
            }
        }
    } catch (error) {
        console.error("Error: " + error)
        return {
            error
        }
    }
}

export async function deleteProduct(productId: EntityId) {
    const session = await auth()

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/products/${productId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${session?.user?.access_token}`,
                'Content-Type': 'application/json'
            }
        })

        const result = await response.json()
        if (response.ok) {
            updateTag('products')
            updateTag(`products__${productId}`)
            return result
        } else {
            console.error(result.msg)
            return {
                error: result.msg
            }
        }
    } catch (error) {
        console.error("Error: " + error)
        return {
            error
        }
    }
}
