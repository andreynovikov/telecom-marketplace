'use server'

import { saveCategory, removeCategory } from '@/lib/server/catalog'
import { requireAdmin } from '@/lib/server/viewer'
import { entityId, errorMessage } from '@/lib/server/input'

import type { Category, EntityId } from '@/lib/domain'

import { revalidatePath, updateTag } from 'next/cache'

import sql from '@/lib/db'

export async function getCategories() {
    const categories = await sql<Category[]>`
        SELECT
            id,
            name,
            parent_id AS parent
        FROM productcategory
        ORDER BY parent_id, seq
    `
    return categories
}

export async function getCategory(categoryId: EntityId) {
    const category = await sql<Category[]>`
        SELECT
            id,
            name,
            parent_id AS parent
        FROM productcategory
        WHERE id = ${categoryId}
    `
    return category[0]
}

export async function createCategory(_currentState: unknown, formData: FormData): Promise<Partial<Category> & { error?: string }> {
    try {
        await requireAdmin()
        const result = await saveCategory('productcategory', formData)
        updateTag('products__categories')
        revalidatePath('/', 'layout')
        return result
    } catch (error) {
        return { error: errorMessage(error) }
    }
}

export async function updateCategory(categoryId: EntityId, _currentState: unknown, formData: FormData): Promise<Partial<Category> & { error?: string }> {
    try {
        await requireAdmin()
        const result = await saveCategory('productcategory', formData, entityId.parse(categoryId))
        updateTag('products__categories')
        revalidatePath('/', 'layout')
        return result
    } catch (error) {
        return { error: errorMessage(error) }
    }
}

export async function deleteCategory(categoryId: EntityId) {
    try {
        await requireAdmin()
        const result = await removeCategory('productcategory', entityId.parse(categoryId))
        updateTag('products__categories')
        revalidatePath('/', 'layout')
        return result
    } catch (error) {
        return { error: errorMessage(error) }
    }
}
