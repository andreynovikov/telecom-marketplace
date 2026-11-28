'use server'

import type { Brand, EntityId } from '@/lib/domain'

import { updateTag } from 'next/cache'

import { auth } from '@/lib/auth'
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

export async function createBrand(_currentState: unknown, formData: FormData): Promise<Partial<Brand> & { error?: unknown }> {
    const values: Record<string, FormDataEntryValue | null> = Object.fromEntries(formData.entries())
    console.log(values)
    const session = await auth()

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/brands`, {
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
            updateTag('brands')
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

export async function updateBrand(brandId: EntityId, _currentState: unknown, formData: FormData): Promise<Partial<Brand> & { error?: unknown }> {
    const values: Record<string, FormDataEntryValue | null> = Object.fromEntries(formData.entries())
    console.log(values)
    const session = await auth()

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/brands/${brandId}`, {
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
            updateTag('brands')
            updateTag(`brands__${brandId}`)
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

export async function deleteBrand(brandId: EntityId) {
    const session = await auth()

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/brands/${brandId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${session?.user?.access_token}`,
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();
        if (response.ok) {
            updateTag('brands')
            updateTag(`brands__${brandId}`)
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
