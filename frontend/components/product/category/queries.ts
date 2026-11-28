'use server'

import type { Category, EntityId } from '@/lib/domain'

import { updateTag } from 'next/cache'

import { auth } from '@/lib/auth'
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

export async function createCategory(_currentState: unknown, formData: FormData): Promise<Partial<Category> & { error?: unknown }> {
    const values: Record<string, FormDataEntryValue | null> = Object.fromEntries(formData.entries())
    console.log(values)
    const session = await auth()

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/products/categories`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${session?.user?.access_token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(values)
        });

        const result = await response.json();
        if (response.ok) {
            console.log(result)
            updateTag('products__categories')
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

export async function updateCategory(categoryId: EntityId, _currentState: unknown, formData: FormData): Promise<Partial<Category> & { error?: unknown }> {
    const values: Record<string, FormDataEntryValue | null> = Object.fromEntries(formData.entries())
    if (values.parent === 'null')
        values.parent = null
    console.log(values)
    const session = await auth()

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/products/categories/${categoryId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${session?.user?.access_token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(values)
        });

        const result = await response.json();
        if (response.ok) {
            console.log(result)
            updateTag('products__categories')
            updateTag(`products__categories__${categoryId}`)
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

export async function deleteCategory(categoryId: EntityId) {
    const session = await auth()

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/products/categories/${categoryId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${session?.user?.access_token}`,
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();
        if (response.ok) {
            updateTag('products__categories')
            updateTag(`products__categories__${categoryId}`)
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
