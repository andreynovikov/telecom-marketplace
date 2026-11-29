import 'server-only'

import type { Sql, TransactionSql } from 'postgres'
import sql from '@/lib/db'
import type { CartItem, MarketplaceUser, Order } from '@/lib/domain'
import { RequestError } from './input'

const productPayload = sql`
    jsonb_build_object(
        'id', p.id, 'code', p.code, 'name', p.name, 'brand', p.brand_id,
        'category', p.category_id, 'description', p.description, 'price', p.price,
        'stock', p.stock, 'add_watermark', p.add_watermark,
        'images', coalesce((
            SELECT jsonb_agg(jsonb_build_object(
                'id', i.id, 'file', i.file, 'width', i.width, 'height', i.height,
                'src', '/products/' || i.product_id || '/' || i.file
            ) ORDER BY i.seq, i.id)
            FROM productimage i WHERE i.product_id = p.id
        ), '[]'::jsonb)
    )
`

export async function readCart(userId: number, connection: Sql | TransactionSql = sql) {
    return [...await connection<CartItem[]>`
        SELECT c.id, c.quantity, ${productPayload} AS product
        FROM cart c JOIN product p ON p.id = c.product_id WHERE c.user_id = ${userId} ORDER BY c.id
    `]
}

export async function setCartQuantity(userId: number, productId: number, quantity: number) {
    return sql.begin(async transaction => {
        await transaction`SELECT id FROM "user" WHERE id = ${userId} FOR UPDATE`
        if (quantity === 0) {
            await transaction`DELETE FROM cart WHERE user_id = ${userId} AND product_id = ${productId}`
        } else {
            await transaction`
                INSERT INTO cart (user_id, product_id, quantity)
                VALUES (${userId}, ${productId}, ${quantity})
                ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = excluded.quantity
            `
        }
        return readCart(userId, transaction)
    })
}

export async function clearCart(userId: number) {
    await sql.begin(async transaction => {
        await transaction`SELECT id FROM "user" WHERE id = ${userId} FOR UPDATE`
        await transaction`DELETE FROM cart WHERE user_id = ${userId}`
    })
}

const orderPayload = sql`
    o.id, o.status, to_char(o.created, 'YYYY-MM-DD"T"HH24:MI:SS.US') AS created, o.comment,
    coalesce((SELECT sum(i.cost::bigint * i.quantity) FROM orderitem i WHERE i.order_id = o.id), 0)::text AS total,
    coalesce((
        SELECT jsonb_agg(jsonb_build_object(
            'id', i.id, 'quantity', i.quantity, 'price', i.price, 'cost', i.cost,
            'product', ${productPayload}
        ) ORDER BY i.id)
        FROM orderitem i JOIN product p ON p.id = i.product_id WHERE i.order_id = o.id
    ), '[]'::jsonb) AS items
`
type OrderRow = Omit<Order, 'total'> & { total: string }
const toOrder = (row: OrderRow): Order => ({ ...row, total: Number(row.total) })

export async function readOrders() {
    return (await sql<OrderRow[]>`SELECT ${orderPayload} FROM "order" o ORDER BY o.created, o.id`).map(toOrder)
}

export async function readOrder(viewer: Pick<MarketplaceUser, 'id' | 'admin'>, id: number, connection: Sql | TransactionSql = sql) {
    const [row] = await connection<OrderRow[]>`
        SELECT ${orderPayload} FROM "order" o
        WHERE o.id = ${id} AND (${viewer.admin} OR o.user_id = ${viewer.id})
    `
    if (!row) throw new RequestError('Заказ не найден', 404)
    return toOrder(row)
}

export async function checkout(userId: number, key: string, comment: string | null) {
    return sql.begin(async transaction => {
        await transaction`SELECT id FROM "user" WHERE id = ${userId} FOR UPDATE`
        const viewer = { id: userId, admin: false }
        const [previous] = await transaction<{ id: number }[]>`
            SELECT id FROM "order" WHERE user_id = ${userId} AND checkout_key = ${key}
        `
        if (previous) return readOrder(viewer, previous.id, transaction)

        const [order] = await transaction<{ id: number }[]>`
            INSERT INTO "order" (user_id, checkout_key, comment) VALUES (${userId}, ${key}, ${comment}) RETURNING id
        `
        const items = await transaction`
            INSERT INTO orderitem (order_id, product_id, quantity, price, cost)
            SELECT ${order.id}, p.id, c.quantity, p.price,
                trunc(p.price * ${priceFactor(userId)})::integer
            FROM cart c JOIN product p ON p.id = c.product_id
            WHERE c.user_id = ${userId} AND c.quantity > 0
        `
        if (!items.count) throw new RequestError('Корзина пуста')
        await transaction`DELETE FROM cart WHERE user_id = ${userId}`
        return readOrder(viewer, order.id, transaction)
    })
}

export function priceFactor(userId: number | null) {
    return sql`coalesce((
        SELECT LEAST(min(pf.factor), 1) FROM contractoruser cu
        JOIN contractor c ON c.id = cu.contractor_id
        JOIN pricefactor pf ON pf.id = c.price_factor_id
        WHERE cu.user_id = ${userId}
    ), 1)`
}
