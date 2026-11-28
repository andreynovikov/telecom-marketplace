'use server'

import type { ActionResult, Contractor, EntityId, MarketplaceUser } from '@/lib/domain'

import { z } from 'zod'
import { updateTag } from 'next/cache'

import { auth } from '@/lib/auth'

export async function getUsers(): Promise<MarketplaceUser[]> {
    const session = await auth()

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/users`, {
        headers: {
            'Authorization': `Bearer ${session?.user?.access_token}`
        },
        next: { tags: ['users'] }
    })

    if (!response.ok) {
        // This will activate the closest `error.js` Error Boundary
        throw new Error('Failed to fetch data')
    }

    return response.json()
}

export async function getUser(userId: EntityId): Promise<MarketplaceUser> {
    const session = await auth()

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/users/${userId}`, {
        headers: {
            'Authorization': `Bearer ${session?.user?.access_token}`
        }
    })

    if (!res.ok) {
        // This will activate the closest `error.js` Error Boundary
        console.error(await res.json())
        throw new Error('Failed to fetch data')
    }

    return res.json()
}

export async function getUserContractors(userId: EntityId): Promise<Contractor[]> {
    const session = await auth()

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/users/${userId}/contractors`, {
        headers: {
            'Authorization': `Bearer ${session?.user?.access_token}`
        },
        //next: { tags: ['users'] }
    })

    if (!response.ok) {
        // This will activate the closest `error.js` Error Boundary
        throw new Error('Failed to fetch data')
    }

    return response.json()
}

const userSchema = z.object({
    name: z.string().trim().min(1),
    email: z.string().trim().email(),
    phone: z.string().trim().min(10).optional().or(z.literal('')),
    provider: z.boolean().optional(),
    consumer: z.boolean().optional(),
    admin: z.boolean().optional()
}).required({
    name: true,
    email: true
})

export async function createUser(_currentState: unknown, formData: FormData): Promise<ActionResult<MarketplaceUser>> {
    const values = Object.fromEntries(formData.entries())
    console.log(values)
    const session = await auth()

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/users`, {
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
            updateTag('users')
            return {
                success: true,
                data: result
            }
        } else {
            console.error(result.msg)
            return {
                success: false,
                error: result.msg
            }
        }
    } catch (error) {
        console.error("Error: " + error)
        return {
            success: false,
            error
        }
    }
}

export async function updateUser(userId: EntityId, _currentState: unknown, formData: FormData): Promise<ActionResult<MarketplaceUser>> {
    const values: Record<string, unknown> = {}
    for (const key of formData.keys()) {
        if (key.startsWith('$')) // nextjs action fields
            continue
        else
            values[key] = formData.get(key)
    }
    if (values.password === '')
        delete values.password
    values.admin = !!values.admin
    values.provider = !!values.provider
    values.consumer = !!values.consumer

    const session = await auth()

    const validated = userSchema.passthrough().safeParse(values)
    console.log(validated)

    if (!validated.success) {
        console.log(validated.error.flatten())
        return {
            errors: validated.error.flatten().fieldErrors,
        }
    }

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/users/${userId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${session?.user?.access_token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(validated.data)
        });

        const result = await response.json();
        if (response.ok) {
            console.log(result)
            updateTag('users')
            return {
                success: true,
                data: result
            }
        } else {
            console.error(result.msg)
            return {
                success: false,
                error: result.msg
            }
        }
    } catch (error) {
        console.error("Error: " + error)
        return {
            success: false,
            error
        }
    }
}

export async function deleteUser(userId: EntityId) {
    const session = await auth()

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/users/${userId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${session?.user?.access_token}`,
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();
        if (response.ok) {
            updateTag('users')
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
