'use server'

import { z } from 'zod'
import { getViewer, requireViewer } from '@/lib/server/viewer'
import { clearCart, readCart, setCartQuantity } from '@/lib/server/commerce'
import { entityId, errorMessage } from '@/lib/server/input'
import type { EntityId } from '@/lib/domain'

export async function getCart() {
    const viewer = await getViewer()
    return viewer ? readCart(viewer.id) : []
}

export async function updateCart(product: EntityId, quantity: number) {
    try {
        const viewer = await requireViewer()
        return await setCartQuantity(viewer.id, entityId.parse(product), z.number().int().min(0).max(32767).parse(quantity))
    } catch (error) {
        return { error: errorMessage(error) }
    }
}

export async function deleteCart() {
    try {
        await clearCart((await requireViewer()).id)
    } catch (error) {
        return { error: errorMessage(error) }
    }
}
