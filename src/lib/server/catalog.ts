import 'server-only'

import { z } from 'zod'
import sql from '@/lib/db'
import type { Brand, Category, PriceFactor, Product, Service } from '@/lib/domain'
import { entityId, formId, formText, requiredText, RequestError } from './input'

type CatalogTable = 'brand' | 'pricefactor' | 'product' | 'service'
type CategoryTable = 'productcategory' | 'servicecategory'
interface CatalogRows {
    brand: Brand
    pricefactor: PriceFactor
    product: Product
    service: Service
}

const schema = {
    brand: z.object({ name: requiredText.max(255) }),
    pricefactor: z.object({
        name: requiredText.max(255),
        factor: z.string().trim().regex(/^\d{1,2}(?:[.,]\d{1,2})?$/).transform(value => value.replace(',', '.')),
    }),
    product: z.object({
        code: requiredText.max(30),
        name: requiredText,
        brand: entityId,
        category: entityId,
        description: formText,
        price: z.string().trim().regex(/^\d+$/).transform(Number).pipe(z.number().int().max(2147483647)),
        stock: z.union([z.literal('').transform(() => null), z.string().regex(/^\d+$/).transform(Number)
            .pipe(z.number().int().min(0).max(2147483647))]),
        add_watermark: z.literal('1').optional().transform(Boolean),
    }).transform(({ brand, category, ...values }) => ({ ...values, brand_id: brand, category_id: category })),
    service: z.object({
        short_name: requiredText.max(255),
        name: requiredText.max(255),
        category: entityId,
        description: formText,
    }).transform(({ category, ...values }) => ({ ...values, category_id: category })),
}

export async function saveCatalog<T extends CatalogTable>(table: T, form: FormData, id?: number) {
    const values = schema[table].parse(Object.fromEntries(form))
    const rows = id === undefined
        ? await sql<CatalogRows[T][]>`INSERT INTO ${sql(table)} ${sql(values)} RETURNING *`
        : await sql<CatalogRows[T][]>`UPDATE ${sql(table)} SET ${sql(values)} WHERE id = ${id} RETURNING *`
    if (!rows[0]) throw new RequestError('Запись не найдена', 404)
    return rows[0]
}

export async function removeCatalog(table: CatalogTable, id: number) {
    const [row] = await sql`DELETE FROM ${sql(table)} WHERE id = ${id} RETURNING id`
    if (!row) throw new RequestError('Запись не найдена', 404)
    return id
}

export async function saveCategory(table: CategoryTable, form: FormData, id?: number) {
    const name = requiredText.max(255).optional().parse(form.get('name') ?? undefined)
    const parent = formId.optional().parse(form.get('parent') ?? undefined)
    const before = z.union([entityId, z.literal('-1').transform(Number)]).optional().parse(form.get('before') ?? undefined)
    return sql.begin(async transaction => {
        await transaction`LOCK TABLE ${transaction(table)} IN SHARE ROW EXCLUSIVE MODE`
        if (id === undefined) {
            const [row] = await transaction<Category[]>`
                INSERT INTO ${transaction(table)} (name, parent_id, seq)
                SELECT ${requiredText.parse(name)}, ${parent ?? null}, coalesce(max(seq), 0) + 1
                FROM ${transaction(table)} RETURNING id, name, parent_id AS parent
            `
            return row
        }

        const [current] = await transaction<Category[]>`
            SELECT id, name, parent_id AS parent FROM ${transaction(table)} WHERE id = ${id}
        `
        if (!current) throw new RequestError('Категория не найдена', 404)
        const target = parent === undefined ? current.parent : parent
        if (target !== null) {
            const [cycle] = await transaction`
                WITH RECURSIVE descendants(id) AS (
                    SELECT ${id}::integer UNION
                    SELECT categories.id FROM ${transaction(table)} categories
                    JOIN descendants ON categories.parent_id = descendants.id
                )
                SELECT id FROM descendants WHERE id = ${target}
            `
            if (cycle) throw new RequestError('Категория не может содержать саму себя')
        }
        await transaction`
            UPDATE ${transaction(table)} SET name = ${name ?? current.name}, parent_id = ${target} WHERE id = ${id}
        `
        if (before !== undefined || target !== current.parent) {
            const siblings = await transaction<{ id: number }[]>`
                SELECT id FROM ${transaction(table)}
                WHERE parent_id IS NOT DISTINCT FROM ${target}::integer AND id <> ${id} ORDER BY seq, id
            `
            const ids = siblings.map(row => row.id)
            const position = before === undefined || before === -1 ? ids.length : ids.indexOf(before)
            if (position < 0) throw new RequestError('Неверная позиция категории')
            ids.splice(position, 0, id)
            await transaction`
                UPDATE ${transaction(table)} AS categories SET seq = ordering.position
                FROM unnest(${ids}::integer[]) WITH ORDINALITY AS ordering(id, position)
                WHERE categories.id = ordering.id
            `
        }
        return { id, name: name ?? current.name, parent: target }
    })
}

export async function removeCategory(table: CategoryTable, id: number) {
    const [row] = await sql`DELETE FROM ${sql(table)} WHERE id = ${id} RETURNING id`
    if (!row) throw new RequestError('Категория не найдена', 404)
    return id
}
