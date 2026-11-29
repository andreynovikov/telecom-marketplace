'use server'

import { saveCatalog, removeCatalog } from '@/lib/server/catalog'
import { requireAdmin } from '@/lib/server/viewer'
import { entityId, errorMessage } from '@/lib/server/input'

import type { Brand, EntityId } from '@/lib/domain'

import { revalidatePath, updateTag } from 'next/cache'

import sql from '@/lib/db'

export async function getBrands() {
    const brands = await sql<Brand[]>`
        SELECT
            id,
            name
        FROM brand
        ORDER BY name
    `
    return brands
}

export async function getBrand(brandId: EntityId) {
    const brand = await sql<Brand[]>`
        SELECT
            id,
            name
        FROM brand
        WHERE id = ${brandId}
    `
    return brand[0]
}

export async function createBrand(_currentState: unknown, formData: FormData): Promise<Partial<Brand> & { error?: string }> {
    try {
        await requireAdmin()
        const result = await saveCatalog('brand', formData)
        updateTag('brands')
        revalidatePath('/', 'layout')
        return result
    } catch (error) {
        return { error: errorMessage(error) }
    }
}

export async function updateBrand(brandId: EntityId, _currentState: unknown, formData: FormData): Promise<Partial<Brand> & { error?: string }> {
    try {
        await requireAdmin()
        const result = await saveCatalog('brand', formData, entityId.parse(brandId))
        updateTag('brands')
        revalidatePath('/', 'layout')
        return result
    } catch (error) {
        return { error: errorMessage(error) }
    }
}

export async function deleteBrand(brandId: EntityId) {
    try {
        await requireAdmin()
        const result = await removeCatalog('brand', entityId.parse(brandId))
        updateTag('brands')
        revalidatePath('/', 'layout')
        return result
    } catch (error) {
        return { error: errorMessage(error) }
    }
}
