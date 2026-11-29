'use server'

import { z } from 'zod'
import { updateTag } from 'next/cache'
import sql from '@/lib/db'
import { requireAdmin, requireViewer } from '@/lib/server/viewer'
import { checkout, readOrder, readOrders } from '@/lib/server/commerce'
import { entityId, errorMessage, formText, RequestError } from '@/lib/server/input'
import type { ActionResult, EntityId, Order } from '@/lib/domain'

export async function getOrders() {
    await requireAdmin()
    return readOrders()
}

export async function getOrder(orderId: EntityId) {
    return readOrder(await requireViewer(), entityId.parse(orderId))
}

export async function createOrder(_currentState: unknown, formData: FormData): Promise<ActionResult<Order>> {
    try {
        const viewer = await requireViewer()
        const key = z.uuid().parse(formData.get('checkoutKey'))
        const comment = formText.parse(formData.get('comment') ?? '')
        const data = await checkout(viewer.id, key, comment)
        updateTag('orders')
        return { success: true, data }
    } catch (error) {
        return { success: false, error: errorMessage(error) }
    }
}

export async function updateOrder(orderId: EntityId, values: Record<string, unknown>): Promise<ActionResult<Order>> {
    try {
        const viewer = await requireViewer()
        const id = entityId.parse(orderId)
        const schema = z.object({
            comment: formText.optional(),
            status: z.coerce.number().pipe(z.union([z.literal(0), z.literal(1), z.literal(8192), z.literal(16384)])).optional(),
        })
        const { status, comment } = schema.parse(values)
        if (!viewer.admin && status !== undefined) throw new RequestError('Доступ запрещён', 403)
        return await sql.begin(async transaction => {
            await readOrder(viewer, id, transaction)
            if (status !== undefined) await transaction`UPDATE "order" SET status = ${status} WHERE id = ${id}`
            if (comment !== undefined) await transaction`UPDATE "order" SET comment = ${comment} WHERE id = ${id}`
            return { success: true, data: await readOrder(viewer, id, transaction) }
        })
    } catch (error) {
        return { success: false, error: errorMessage(error) }
    }
}
