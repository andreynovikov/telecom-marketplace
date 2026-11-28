'use server'

import type { EntityId, PriceFactor } from '@/lib/domain'

import { updateTag } from 'next/cache'

import { auth } from '@/lib/auth'

export async function getPriceFactors(): Promise<PriceFactor[]> {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/price-factors`, { next: { tags: ['pricefactors'] } })

    if (!res.ok) {
        // This will activate the closest `error.js` Error Boundary
        throw new Error('Failed to fetch data')
    }

    return res.json()
}

export async function getPriceFactor(factorId: EntityId): Promise<PriceFactor> {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/price-factors/${factorId}`, { next: { tags: [`pricefactors__${factorId}`] } })

    if (!res.ok) {
        // This will activate the closest `error.js` Error Boundary
        throw new Error('Failed to fetch data')
    }

    return res.json()
}

export async function createPriceFactor(_currentState: unknown, formData: FormData): Promise<Partial<PriceFactor> & { error?: unknown }> {
    const values: Record<string, FormDataEntryValue | null> = Object.fromEntries(formData.entries())
    console.log(values)
    const session = await auth()

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/price-factors`, {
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
            updateTag('pricefactors')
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

export async function updatePriceFactor(factorId: EntityId, _currentState: unknown, formData: FormData): Promise<Partial<PriceFactor> & { error?: unknown }> {
    const values: Record<string, FormDataEntryValue | null> = Object.fromEntries(formData.entries())
    console.log(values)
    const session = await auth()

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/price-factors/${factorId}`, {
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
            updateTag('pricefactors')
            updateTag(`pricefactors__${factorId}`)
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

export async function deletePriceFactor(factorId: EntityId) {
    const session = await auth()

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/price-factors/${factorId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${session?.user?.access_token}`,
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();
        if (response.ok) {
            updateTag('pricefactors')
            updateTag(`pricefactors__${factorId}`)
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
