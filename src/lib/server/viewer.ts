import 'server-only'

import { cache } from 'react'
import { headers } from 'next/headers'
import { getAuth } from '@/lib/auth'
import { getAccount } from './accounts'
import { entityId, RequestError } from './input'

export const getViewer = cache(async () => {
    const requestHeaders = await headers()
    const session = await getAuth().api.getSession({ headers: requestHeaders })
    return session ? getAccount(entityId.parse(session.user.id)) : null
})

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
