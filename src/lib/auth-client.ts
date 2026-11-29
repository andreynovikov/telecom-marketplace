'use client'

import { createAuthClient } from 'better-auth/react'
import { inferAdditionalFields, usernameClient } from 'better-auth/client/plugins'
import type { getAuth } from '@/lib/auth'

export const authClient = createAuthClient({
    plugins: [inferAdditionalFields<ReturnType<typeof getAuth>>(), usernameClient({ displayUsername: false })],
})

export async function signInLocal(formData: FormData): Promise<{ error?: boolean; message?: string }> {
    const identifier = String(formData.get('email') ?? '').trim()
    const password = String(formData.get('password') ?? '')
    if (!identifier || identifier.length > 254 || !password || password.length > 1024)
        return { error: true, message: 'Неверный логин или пароль' }

    try {
        const { error } = identifier.includes('@')
            ? await authClient.signIn.email({ email: identifier, password })
            : await authClient.signIn.username({ username: identifier, password })
        if (error) {
            return {
                error: true,
                message: error.status === 429 ? 'Слишком много попыток. Повторите позже' : 'Неверный логин или пароль',
            }
        }
        return {}
    } catch {
        return { error: true, message: 'Не удалось войти. Повторите позже' }
    }
}

export async function logout() {
    const { error } = await authClient.signOut()
    if (!error) window.location.assign('/')
}
