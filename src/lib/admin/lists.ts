import 'server-only'

import { redirect } from 'next/navigation'
import type { PendingQuery, Row } from 'postgres'
import sql, { and } from '@/lib/db'
import { getViewer } from '@/lib/server/viewer'
import { readTableQuery, type AdminListKey, type AdminRow, type Options, type SearchParams, type TableQuery } from './tables'

type Fragment = PendingQuery<Row[]>
type Source = { from: Fragment; select: Fragment; where: Fragment[]; order?: Partial<Record<keyof AdminRow, Fragment>> }

export async function requireAdminPage() {
    if (!(await getViewer())?.admin) redirect('/login')
}

function source(key: AdminListKey, query: TableQuery): Source {
    const { q, filters: f } = query
    const where: Fragment[] = []
    switch (key) {
        case 'orders':
            if (q) where.push(sql`position(${q} in o.id::text) > 0`)
            if (f.status) where.push(sql`o.status = ${Number(f.status)}`)
            if (f.from) where.push(sql`o.created >= ${f.from}::date`)
            if (f.to) where.push(sql`o.created < ${f.to}::date + interval '1 day'`)
            return {
                from: sql`"order" o`, where, order: { created: sql`o.created` },
                select: sql`o.id, o.status, to_char(o.created, 'DD.MM.YYYY HH24:MI') AS created,
                    coalesce((SELECT sum(item.cost::bigint * item.quantity) FROM orderitem item WHERE item.order_id = o.id), 0) AS total`,
            }
        case 'providers':
        case 'consumers': {
            const isConsumer = key === 'consumers'
            where.push(sql`c.kind = ${isConsumer ? 2 : 1}`)
            if (q) where.push(sql`(position(lower(${q}) in lower(c.name)) > 0 OR position(${q} in c.inn) > 0)`)
            if (f.status) where.push(sql`c.status = ${Number(f.status)}`)
            if (f.priceCategory) where.push(sql`c.price_factor_id = ${Number(f.priceCategory)}`)
            if (f.endConsumer) where.push(sql`c.end_consumer = ${f.endConsumer === 'yes'}`)
            return {
                from: isConsumer ? sql`contractor c LEFT JOIN pricefactor pf ON pf.id = c.price_factor_id` : sql`contractor c`,
                select: isConsumer ? sql`c.id, c.name, c.inn, c.status, c.end_consumer AS "endConsumer", pf.name AS "priceCategory"`
                    : sql`c.id, c.name, c.inn, c.status`, where,
            }
        }
        case 'priceFactors':
            if (q) where.push(sql`position(lower(${q}) in lower(pf.name)) > 0`)
            if (f.min) where.push(sql`pf.factor >= ${f.min}::numeric`)
            if (f.max) where.push(sql`pf.factor <= ${f.max}::numeric`)
            return { from: sql`pricefactor pf`, select: sql`pf.id, pf.name, pf.factor`, where }
        case 'products':
            if (q) where.push(sql`(position(lower(${q}) in lower(p.code)) > 0 OR position(lower(${q}) in lower(p.name)) > 0)`)
            if (f.brand) where.push(sql`p.brand_id = ${Number(f.brand)}`)
            if (f.category) where.push(sql`p.category_id = ${Number(f.category)}`)
            if (f.min) where.push(sql`p.price >= ${f.min}::numeric`)
            if (f.max) where.push(sql`p.price <= ${f.max}::numeric`)
            if (f.stock === 'available') where.push(sql`p.stock > 0`)
            if (f.stock === 'out') where.push(sql`p.stock <= 0`)
            if (f.stock === 'unknown') where.push(sql`p.stock IS NULL`)
            return {
                from: sql`product p LEFT JOIN brand b ON b.id = p.brand_id LEFT JOIN productcategory c ON c.id = p.category_id`,
                select: sql`p.id, p.code, p.name, b.name AS "brandName", c.name AS "categoryName", p.price, p.stock,
                    EXISTS (SELECT 1 FROM productimage i WHERE i.product_id = p.id) AS images,
                    nullif(p.description, '') IS NOT NULL AS description`, where,
            }
        case 'services': {
            const attachments = sql`EXISTS (SELECT 1 FROM servicefile f WHERE f.service_id = s.id)`
            if (q) where.push(sql`(position(lower(${q}) in lower(s.name)) > 0 OR position(lower(${q}) in lower(s.short_name)) > 0)`)
            if (f.category) where.push(sql`s.category_id = ${Number(f.category)}`)
            if (f.attachments) where.push(sql`${attachments} = ${f.attachments === 'yes'}`)
            return {
                from: sql`service s LEFT JOIN servicecategory c ON c.id = s.category_id`,
                select: sql`s.id, s.name, c.name AS "categoryName", ${attachments} AS attachments,
                    nullif(s.description, '') IS NOT NULL AS description`, where,
            }
        }
        case 'brands':
            if (q) where.push(sql`position(lower(${q}) in lower(b.name)) > 0`)
            return { from: sql`brand b`, select: sql`b.id, b.name`, where }
        case 'subjects':
            if (q) where.push(sql`(position(${q} in s.code::text) > 0 OR position(lower(${q}) in lower(s.name)) > 0)`)
            return { from: sql`subject s`, select: sql`s.code AS id, s.code, s.name`, where }
        case 'users':
            if (q) where.push(sql`(position(lower(${q}) in lower(u.email)) > 0 OR position(lower(${q}) in lower(u.name)) > 0
                OR position(lower(${q}) in lower(u.phone)) > 0)`)
            if (f.admin) where.push(sql`u.admin = ${f.admin === 'yes'}`)
            return {
                from: sql`"user" u`,
                select: sql`u.id, u.email, u.name, u.phone, u.admin, ARRAY(
                    SELECT cu.contractor_id FROM contractoruser cu WHERE cu.user_id = u.id ORDER BY cu.contractor_id
                ) AS "contractorIds"`, where,
            }
    }
}

async function filterOptions(key: AdminListKey): Promise<Options> {
    const selectOptions = (table: 'brand' | 'productcategory' | 'servicecategory' | 'pricefactor') =>
        sql<{ value: string; label: string }[]>`SELECT id::text AS value, name AS label FROM ${sql(table)} ORDER BY name, id`
    if (key === 'products') {
        const [brand, category] = await Promise.all([selectOptions('brand'), selectOptions('productcategory')])
        return { brand, category }
    }
    if (key === 'services') return { category: await selectOptions('servicecategory') }
    if (key === 'consumers') return { priceCategory: await selectOptions('pricefactor') }
    return {}
}

export async function readAdminList(key: AdminListKey, raw: SearchParams) {
    await requireAdminPage()
    const query = readTableQuery(key, raw)
    const { from, select, where, order } = source(key, query)
    const predicates = where.length ? sql`WHERE ${and(where)}` : sql``
    const ordering = order?.[query.sort] ?? sql(query.sort)
    const direction = query.direction === 'desc' ? sql`DESC` : sql`ASC`
    const tieBreaker = query.sort === 'id' ? sql`` : sql`, id ASC`
    const [result, options] = await Promise.all([
        sql.begin('isolation level repeatable read read only', async transaction => {
            const [count] = await transaction<{ count: number }[]>`SELECT count(*)::integer AS count FROM ${from} ${predicates}`
            const page = Math.min(query.page, Math.max(1, Math.ceil(count.count / query.pageSize)))
            const rows = count.count === 0 ? [] : [...await transaction<AdminRow[]>`
                SELECT ${select} FROM ${from} ${predicates}
                ORDER BY ${ordering} ${direction} NULLS LAST${tieBreaker}
                LIMIT ${query.pageSize} OFFSET ${(page - 1) * query.pageSize}
            `]
            return { rows, count: count.count, query: { ...query, page } }
        }),
        filterOptions(key),
    ])
    // postgres.js rows may have driver-specific metadata, so only serialize columns.
    return { ...result, rows: result.rows.map(row => ({ ...row })), options }
}
