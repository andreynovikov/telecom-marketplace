import { createLocalAccount, hashPassword } from '@/lib/server/accounts'
import sql from '@/lib/db'
import { z } from 'zod'

async function main() {
    const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim()
    const password = process.env.BOOTSTRAP_ADMIN_PASSWORD
    if (!email || !z.email().max(254).safeParse(email).success || !password || password.length < 12 || password.length > 1024)
        throw new Error('Set BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD (12 characters or more)')

    const passwordHash = await hashPassword(password)
    await sql.begin(transaction => createLocalAccount(transaction, {
        email, name: 'Администратор', passwordHash, admin: true,
    }))
}

void main().catch(error => {
    console.error(error?.code === '23505' ? 'An account with this email already exists'
        : error instanceof Error ? error.message : 'Admin bootstrap failed')
    process.exitCode = 1
}).finally(() => sql.end())
