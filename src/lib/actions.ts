'use server'

import { redirect } from 'next/navigation'

import { signUp, signIn, signOut } from '@/lib/auth'

export async function register(_currentState: unknown, formData: FormData) {
    formData.append('redirectTo', '/login/redirect')
    return await signUp(formData)
}

export async function login(_currentState: unknown, formData: FormData): Promise<{ error?: boolean; message?: string }> {
    const values = Object.fromEntries(formData.entries())
    try {
        await signIn('credentials', {...values, redirect: false})
    } catch (error) {
        return {
            error: true,
            message: error instanceof Error
                ? error.cause && typeof error.cause === 'object' && 'err' in error.cause && error.cause.err instanceof Error
                    ? error.cause.err.message
                    : error.message
                : String(error)
        }
    }
    redirect('/login/redirect')
}

export async function logout() {
    await signOut({
        redirectTo: '/'
    })
}
