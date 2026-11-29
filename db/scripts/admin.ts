import { hashPassword } from '@/lib/server/accounts'
import sql from '@/lib/db'

async function main() {
    const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim()
    const password = process.env.BOOTSTRAP_ADMIN_PASSWORD
    if (!email || !email.includes('@') || !password || password.length < 12)
        throw new Error('Set BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD (12 characters or more)')

    const hash = await hashPassword(password)
    const rows = await sql`
        INSERT INTO "user" (email, name, password, admin)
        VALUES (${email}, 'Администратор', ${hash}, true)
        ON CONFLICT (email) DO NOTHING RETURNING id
    `
    if (!rows.length) throw new Error('An account with this email already exists')
}

void main().catch(error => {
    console.error(error instanceof Error ? error.message : 'Admin bootstrap failed')
    process.exitCode = 1
}).finally(() => sql.end())
