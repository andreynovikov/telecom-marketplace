import 'server-only'

import { createHash } from 'node:crypto'
import bcrypt from 'bcrypt'
import type { TransactionSql } from 'postgres'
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

export async function saveCredentialPassword(transaction: TransactionSql, userId: number, passwordHash: string) {
    await transaction`
        INSERT INTO auth_account (user_id, account_id, provider_id, password)
        VALUES (${userId}, ${String(userId)}, 'credential', ${passwordHash})
        ON CONFLICT (provider_id, account_id) DO UPDATE SET password = EXCLUDED.password, updated_at = now()
    `
}

export async function createLocalAccount(
    transaction: TransactionSql,
    values: { name: string; email: string; passwordHash: string } & Partial<Omit<MarketplaceUser, 'id' | 'name' | 'email'>>
) {
    const [user] = await transaction<MarketplaceUser[]>`
        INSERT INTO "user" (name, email, phone, position, provider, consumer, admin)
        VALUES (${values.name}, ${values.email.toLowerCase()}, ${values.phone ?? null}, ${values.position ?? null},
            ${values.provider ?? false}, ${values.consumer ?? false}, ${values.admin ?? false})
        RETURNING ${profileFields}
    `
    await saveCredentialPassword(transaction, user.id, values.passwordHash)
    return user
}
