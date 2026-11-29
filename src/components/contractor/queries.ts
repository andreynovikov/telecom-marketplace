'use server'

import { z } from 'zod'
import { updateTag } from 'next/cache'
import sql from '@/lib/db'
import type { Sql, TransactionSql } from 'postgres'
import { getViewer, requireAdmin, requireViewer } from '@/lib/server/viewer'
import { entityId, errorMessage, formId, formText, requiredText, RequestError } from '@/lib/server/input'
import type { ActionResult, Contractor, EntityId, MarketplaceUser, QueryFilter } from '@/lib/domain'

type Actor = Pick<MarketplaceUser, 'id' | 'admin' | 'provider' | 'consumer'>
const kindSchema = z.union([z.literal(1), z.literal(2), z.literal('1').transform(() => 1 as const), z.literal('2').transform(() => 2 as const)])
const statusSchema = z.coerce.number().pipe(z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(16), z.literal(64)]))
const contractorSchema = z.object({
    kind: kindSchema,
    name: requiredText,
    inn: z.string().trim().regex(/^(?:\d{10}|\d{12})$/, 'Должен содержать 10 или 12 цифр'),
    legal_address: requiredText,
    contact_phone: requiredText,
    cover_letter: formText.optional(),
    experience: formText.optional(),
    company_info: formId.optional(),
    pricelist: formId.optional(),
    end_consumer: z.literal('1').optional(),
})

function filePayload(id: 'company_info_id' | 'pricelist_id') {
    return sql`(
        SELECT jsonb_build_object('id', f.id, 'name', f.name, 'file', f.file, 'size', f.size,
            'src', 'users/' || f.user_id || '/' || f.file)
        FROM userfile f WHERE f.id = ${sql('c.' + id)}
    )`
}

async function list(actor: Actor, id?: number, kind?: number, connection: Sql | TransactionSql = sql) {
    return connection<Contractor[]>`
        SELECT c.id, c.name, c.kind, c.status, c.end_consumer, c.inn, c.legal_address, c.contact_phone,
            c.cover_letter, c.experience,
            CASE WHEN ${actor.admin} THEN c.price_factor_id::text ELSE coalesce(pf.factor::text, '1') END AS price_factor,
            CASE WHEN ${actor.admin} THEN c.comment END AS comment,
            CASE WHEN ${actor.admin} THEN jsonb_build_array(coalesce((
                SELECT jsonb_agg(user_id ORDER BY user_id) FROM contractoruser WHERE contractor_id = c.id
            ), '[]'::jsonb)) END AS users,
            ${filePayload('company_info_id')} AS company_info, ${filePayload('pricelist_id')} AS pricelist,
            coalesce((SELECT jsonb_agg(jsonb_build_object('id', service_id, 'approved', approved) ORDER BY id)
                FROM catalogue WHERE contractor_id = c.id), '[]'::jsonb) AS services,
            coalesce((SELECT jsonb_agg(jsonb_build_object('code', subject_id, 'approved', approved) ORDER BY id)
                FROM geography WHERE contractor_id = c.id), '[]'::jsonb) AS geography
        FROM contractor c LEFT JOIN pricefactor pf ON pf.id = c.price_factor_id
        WHERE (${id ?? null}::integer IS NULL OR c.id = ${id ?? null})
            AND (${kind ?? null}::smallint IS NULL OR c.kind = ${kind ?? null})
            AND (${actor.admin} OR EXISTS (
                SELECT FROM contractoruser cu WHERE cu.contractor_id = c.id AND cu.user_id = ${actor.id}
            ))
        ORDER BY c.id
    `
}

async function one(actor: Actor, id: number, connection: Sql | TransactionSql = sql) {
    const [row] = await list(actor, id, undefined, connection)
    if (!row) throw new RequestError('Контрагент не найден', 404)
    if (actor.admin && row.price_factor !== null) row.price_factor = Number(row.price_factor)
    return row
}

export async function getContractors(filters: QueryFilter[] | null = null) {
    const actor = await getViewer()
    const kind = filters?.find(filter => filter.field === 'kind')?.value
    if (!actor) return []
    const rows = await list(actor, undefined, kind === undefined ? undefined : kindSchema.parse(kind))
    return actor.admin ? rows.map(row => ({ ...row, price_factor: row.price_factor === null ? null : Number(row.price_factor) })) : rows
}

export async function getContractor(id: EntityId) {
    return one(await requireViewer(), entityId.parse(id))
}

function validateRole(actor: Actor, kind: 1 | 2) {
    if (!actor.admin && !(kind === 1 ? actor.provider : actor.consumer)) {
        throw new RequestError('Доступ запрещён', 403)
    }
}

async function validateAttachments(connection: Sql | TransactionSql, actor: Actor, files: (number | null | undefined)[]) {
    const ids = [...new Set(files.filter((id): id is number => typeof id === 'number'))]
    if (!ids.length) return
    const rows = await connection`SELECT id FROM userfile WHERE id = ANY(${ids}::integer[])
        AND (${actor.admin} OR user_id = ${actor.id}) FOR KEY SHARE`
    if (rows.length !== ids.length) throw new RequestError('Файл не найден', 404)
}

function contractorValues(values: z.infer<typeof contractorSchema>) {
    const { company_info, pricelist, end_consumer, ...fields } = values
    return {
        ...fields, end_consumer: Boolean(end_consumer),
        cover_letter: fields.cover_letter ?? null, experience: fields.experience ?? null,
        company_info_id: company_info ?? null, pricelist_id: pricelist ?? null,
    }
}

function actionError(error: unknown): ActionResult<Contractor> {
    if (error instanceof z.ZodError) return { success: false, errors: z.flattenError(error).fieldErrors }
    return { success: false, error: errorMessage(error) }
}

export async function saveContractor(_currentState: unknown, formData: FormData): Promise<ActionResult<Contractor>> {
    try {
        const actor = await requireViewer()
        const values = contractorSchema.parse(Object.fromEntries(formData))
        validateRole(actor, values.kind)
        const data = await sql.begin(async transaction => {
            await transaction`SELECT id FROM "user" WHERE id = ${actor.id} FOR UPDATE`
            await validateAttachments(transaction, actor, [values.company_info, values.pricelist])
            const [existing] = await transaction<{ id: number }[]>`
                SELECT c.id FROM contractor c JOIN contractoruser cu ON c.id = cu.contractor_id
                WHERE cu.user_id = ${actor.id} AND c.kind = ${values.kind} ORDER BY c.id LIMIT 1 FOR UPDATE OF c
            `
            const fields = contractorValues(values)
            if (existing) {
                await transaction`
                    UPDATE contractor SET ${transaction(fields)}, status = 1 WHERE id = ${existing.id}
                `
                return one(actor, existing.id, transaction)
            }
            const [created] = await transaction<{ id: number }[]>`
                INSERT INTO contractor ${transaction(fields)} RETURNING id
            `
            await transaction`INSERT INTO contractoruser (contractor_id, user_id) VALUES (${created.id}, ${actor.id})`
            return one(actor, created.id, transaction)
        })
        updateTag('contractors')
        return { success: true, data }
    } catch (error) {
        return actionError(error)
    }
}

export async function createContractor(_currentState: unknown, formData: FormData): Promise<ActionResult<Contractor>> {
    try {
        await requireAdmin()
        const values = contractorSchema.parse(Object.fromEntries(formData))
        const [row] = await sql<Contractor[]>`INSERT INTO contractor ${sql(contractorValues(values))} RETURNING *`
        updateTag('contractors')
        return { success: true, data: row }
    } catch (error) {
        return actionError(error)
    }
}

const relationshipIds = z.array(entityId).transform(ids => [...new Set(ids)])
const adminSchema = z.object({
    name: requiredText.optional(),
    legal_address: requiredText.optional(),
    contact_phone: requiredText.optional(),
    price_factor: formId.optional(),
    comment: formText.optional(),
    status: statusSchema.optional(),
    catalogue: relationshipIds.optional(),
    geography: relationshipIds.optional(),
})

export async function updateContractor(contractorId: EntityId, values: Record<string, unknown>): Promise<ActionResult<Contractor>> {
    try {
        const actor = await requireAdmin()
        const id = entityId.parse(contractorId)
        const { catalogue, geography, price_factor, ...fields } = adminSchema.parse(values)
        const data = await sql.begin(async transaction => {
            const [target] = await transaction`SELECT id FROM contractor WHERE id = ${id} FOR UPDATE`
            if (!target) throw new RequestError('Контрагент не найден', 404)
            const update = price_factor === undefined ? fields : { ...fields, price_factor_id: price_factor }
            if (Object.keys(update).length) await transaction`UPDATE contractor SET ${transaction(update)} WHERE id = ${id}`
            if (catalogue) await transaction`
                UPDATE catalogue SET approved = (service_id = ANY(${catalogue}::integer[])) WHERE contractor_id = ${id}
            `
            if (geography) await transaction`
                UPDATE geography SET approved = (subject_id = ANY(${geography}::integer[])) WHERE contractor_id = ${id}
            `
            return one(actor, id, transaction)
        })
        updateTag('contractors')
        return { success: true, data }
    } catch (error) {
        return actionError(error)
    }
}

export async function deleteContractor(contractorId: EntityId) {
    try {
        await requireAdmin()
        const id = entityId.parse(contractorId)
        await sql.begin(async transaction => {
            await transaction`SELECT id FROM contractor WHERE id = ${id} FOR UPDATE`
            await transaction`DELETE FROM catalogue WHERE contractor_id = ${id}`
            await transaction`DELETE FROM geography WHERE contractor_id = ${id}`
            await transaction`DELETE FROM contractoruser WHERE contractor_id = ${id}`
            const [row] = await transaction`DELETE FROM contractor WHERE id = ${id} RETURNING id`
            if (!row) throw new RequestError('Контрагент не найден', 404)
        })
        updateTag('contractors')
        return id
    } catch (error) {
        return { error: errorMessage(error) }
    }
}

async function saveRelationships(kind: 'catalogue' | 'geography', formData: FormData): Promise<ActionResult<Contractor>> {
    try {
        const actor = await requireViewer()
        validateRole(actor, 1)
        const ids = relationshipIds.parse(formData.getAll(kind))
        const column = kind === 'catalogue' ? 'service_id' : 'subject_id'
        const data = await sql.begin(async transaction => {
            const [row] = await transaction<{ id: number }[]>`
                SELECT c.id FROM contractor c JOIN contractoruser cu ON c.id = cu.contractor_id
                WHERE cu.user_id = ${actor.id} AND c.kind = 1 ORDER BY c.id LIMIT 1 FOR UPDATE OF c
            `
            if (!row) throw new RequestError('Сначала заполните анкету')
            await transaction`
                DELETE FROM ${transaction(kind)}
                WHERE contractor_id = ${row.id} AND NOT (${transaction(column)} = ANY(${ids}::integer[]))
            `
            await transaction`
                INSERT INTO ${transaction(kind)} (contractor_id, ${transaction(column)})
                SELECT ${row.id}, id FROM unnest(${ids}::integer[]) AS selected(id) ON CONFLICT DO NOTHING
            `
            await transaction`UPDATE contractor SET status = 1 WHERE id = ${row.id}`
            return one(actor, row.id, transaction)
        })
        updateTag('contractors')
        return { success: true, data }
    } catch (error) {
        return actionError(error)
    }
}

export async function saveCatalogue(_currentState: unknown, formData: FormData) {
    return saveRelationships('catalogue', formData)
}

export async function saveGeography(_currentState: unknown, formData: FormData) {
    return saveRelationships('geography', formData)
}
