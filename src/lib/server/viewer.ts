import 'server-only'

import { cache } from 'react'
import { auth } from '@/lib/auth'
import { RequestError } from './input'

// The Auth.js session callback reads the current account and permissions from PostgreSQL.
export const getViewer = cache(async () => (await auth())?.user ?? null)

export async function requireViewer() {
    const viewer = await getViewer()
    if (!viewer) throw new RequestError('Требуется авторизация', 401)
    return viewer
}

export async function requireAdmin() {
    const viewer = await requireViewer()
    if (!viewer.admin) throw new RequestError('Доступ запрещён', 403)
    return viewer
}
