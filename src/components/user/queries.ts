'use server'

import { z } from 'zod'
import sql from '@/lib/db'
import { createLocalAccount, hashPassword, profileFields, saveCredentialPassword } from '@/lib/server/accounts'
import { requireAdmin, requireViewer } from '@/lib/server/viewer'
import { entityId, errorMessage, formText, requiredText, RequestError } from '@/lib/server/input'
import type { ActionResult, Contractor, EntityId, MarketplaceUser } from '@/lib/domain'

const userSchema = z.object({
    name: requiredText.max(255),
    email: requiredText.max(254).pipe(z.email()),
    phone: formText.optional(),
    position: formText.optional(),
    password: z.string().max(1024).optional(),
    provider: z.literal('1').optional(),
    consumer: z.literal('1').optional(),
    admin: z.literal('1').optional(),
})

export async function getUsers() {
    await requireAdmin()
    return sql<MarketplaceUser[]>`SELECT ${profileFields} FROM "user" ORDER BY id`
}

export async function getUserContractors(userId: EntityId) {
    await requireAdmin()
    return sql<Pick<Contractor, 'id' | 'status'>[]>`
        SELECT c.id, c.status FROM contractor c JOIN contractoruser cu ON c.id = cu.contractor_id
        WHERE cu.user_id = ${entityId.parse(userId)} ORDER BY c.id
    `
}

export async function createUser(_currentState: unknown, formData: FormData): Promise<ActionResult<MarketplaceUser>> {
    try {
        await requireAdmin()
        const values = userSchema.parse(Object.fromEntries(formData))
        const passwordHash = await hashPassword(z.string().min(1).parse(values.password))
        const data = await sql.begin(transaction => createLocalAccount(transaction, {
            ...values, passwordHash, provider: Boolean(values.provider), consumer: Boolean(values.consumer),
            admin: Boolean(values.admin),
        }))
        return { success: true, data }
    } catch (error) {
        return { success: false, error: errorMessage(error) }
    }
}

export async function updateUser(userId: EntityId, _currentState: unknown, formData: FormData): Promise<ActionResult<MarketplaceUser>> {
    try {
        const actor = await requireViewer()
        const id = entityId.parse(userId)
        if (!actor.admin && actor.id !== id) throw new RequestError('Доступ запрещён', 403)
        const values = userSchema.parse(Object.fromEntries(formData))
        const passwordHash = values.password ? await hashPassword(values.password) : null
        const email = values.email.toLowerCase()
        const data = await sql.begin(async transaction => {
            const [updated] = await transaction<MarketplaceUser[]>`
                UPDATE "user" SET name = ${values.name}, email = ${email}, phone = ${values.phone ?? null},
                    position = ${values.position ?? null}, updated_at = now(),
                    email_verified = (email = ${email}) AND email_verified,
                    legacy_login = CASE WHEN email = ${email} THEN legacy_login END,
                    provider = CASE WHEN ${actor.admin} THEN ${Boolean(values.provider)} ELSE provider END,
                    consumer = CASE WHEN ${actor.admin} THEN ${Boolean(values.consumer)} ELSE consumer END,
                    admin = CASE WHEN ${actor.admin && id !== 1} THEN ${Boolean(values.admin)} ELSE admin END
                WHERE id = ${id} RETURNING ${profileFields}
            `
            if (!updated) throw new RequestError('Пользователь не найден', 404)
            if (passwordHash) await saveCredentialPassword(transaction, id, passwordHash)
            return updated
        })
        return { success: true, data }
    } catch (error) {
        if (error instanceof z.ZodError) return { success: false, errors: z.flattenError(error).fieldErrors }
        return { success: false, error: errorMessage(error) }
    }
}

export async function deleteUser(userId: EntityId) {
    try {
        const actor = await requireAdmin()
        const id = entityId.parse(userId)
        if (id === 1 || id === actor.id) throw new RequestError('Эту учётную запись нельзя удалить')
        const [row] = await sql`DELETE FROM "user" WHERE id = ${id} RETURNING id`
        if (!row) throw new RequestError('Пользователь не найден', 404)
        return id
    } catch (error) {
        return { error: errorMessage(error) }
    }
}
