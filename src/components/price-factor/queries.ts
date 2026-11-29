'use server'

import { saveCatalog, removeCatalog } from '@/lib/server/catalog'
import { requireAdmin } from '@/lib/server/viewer'
import { entityId, errorMessage } from '@/lib/server/input'

import type { EntityId, PriceFactor } from '@/lib/domain'

import { revalidatePath, updateTag } from 'next/cache'


import sql from '@/lib/db'

export async function getPriceFactors() {
    return sql<PriceFactor[]>`SELECT id, name, factor::text FROM pricefactor ORDER BY factor DESC`
}

export async function getPriceFactor(factorId: EntityId) {
    return (await sql<PriceFactor[]>`SELECT id, name, factor::text FROM pricefactor WHERE id = ${entityId.parse(factorId)}`)[0]
}

export async function createPriceFactor(_currentState: unknown, formData: FormData): Promise<Partial<PriceFactor> & { error?: string }> {
    try {
        await requireAdmin()
        const result = await saveCatalog('pricefactor', formData)
        updateTag('pricefactors')
        revalidatePath('/', 'layout')
        return result
    } catch (error) {
        return { error: errorMessage(error) }
    }
}

export async function updatePriceFactor(factorId: EntityId, _currentState: unknown, formData: FormData): Promise<Partial<PriceFactor> & { error?: string }> {
    try {
        await requireAdmin()
        const result = await saveCatalog('pricefactor', formData, entityId.parse(factorId))
        updateTag('pricefactors')
        revalidatePath('/', 'layout')
        return result
    } catch (error) {
        return { error: errorMessage(error) }
    }
}

export async function deletePriceFactor(factorId: EntityId) {
    try {
        await requireAdmin()
        const result = await removeCatalog('pricefactor', entityId.parse(factorId))
        updateTag('pricefactors')
        revalidatePath('/', 'layout')
        return result
    } catch (error) {
        return { error: errorMessage(error) }
    }
}
