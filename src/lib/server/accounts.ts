import 'server-only'

import { createHash } from 'node:crypto'
import bcrypt from 'bcrypt'
import sql from '@/lib/db'
import type { MarketplaceUser } from '@/lib/domain'

export const profileFields = sql`id, name, email, phone, position, provider, consumer, admin`

function passwordInput(password: string) {
    // Flask-Bcrypt pre-hashes every password when long-password mode is enabled.
    return process.env.LEGACY_BCRYPT_PREHASH === 'false'
        ? password
        : createHash('sha256').update(password, 'utf8').digest('hex')
}

export const hashPassword = (password: string) => bcrypt.hash(passwordInput(password), 12)
export const verifyPassword = (password: string, hash: string) => bcrypt.compare(passwordInput(password), hash)

export async function getAccount(id: number) {
    return (await sql<MarketplaceUser[]>`SELECT ${profileFields} FROM "user" WHERE id = ${id}`)[0] ?? null
}

export async function authenticate(email: string, password: string) {
    const [user] = await sql<(MarketplaceUser & { password: string })[]>`
        SELECT ${profileFields}, password FROM "user" WHERE email = ${email}
    `
    if (!user || !await verifyPassword(password, user.password)) return null
    return { id: String(user.id), name: user.name, email: user.email }
}
