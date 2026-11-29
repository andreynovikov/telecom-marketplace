'use server'

import { saveCatalog, removeCatalog } from '@/lib/server/catalog'
import { requireAdmin } from '@/lib/server/viewer'
import { entityId, errorMessage } from '@/lib/server/input'

import type { Attachment, EntityId, QueryFilter, Service, ServiceListItem } from '@/lib/domain'

import { revalidatePath, updateTag } from 'next/cache'

import sql, { and, comma } from '@/lib/db'

export async function getServices(filters: QueryFilter[] | null = null) {
    const select = [
        sql`id`,
        sql`short_name`,
        sql`name`,
        sql`description`,
        sql`category_id`,
    ]
    const from = [sql`service`]
    const where = []
    let order = sql`service.name`

    //let key = ''
    if (filters !== null) {
        for (const filter of filters)
            if (filter.field === 'text') {
                select.push(sql`ts_rank_cd(service.fts_vector, query) AS rank`)
                from.push(sql`plainto_tsquery('russian', ${typeof filter.value === 'string' ? filter.value.slice(0, 1000) : ''}) AS query`)
                where.push(sql`service.fts_vector @@ query`)
                order = sql`rank DESC`
            } else if (filter.field === 'category_id') {
                const ids = (Array.isArray(filter.value) ? filter.value : [filter.value]).map(value => entityId.parse(value))
                where.push(sql`service.category_id = ANY(${ids}::integer[])`)
            }
        //key = '__' + stringify(filters)
    }

    const services = await sql<ServiceListItem[]>`
        SELECT ${comma(select)} FROM ${comma(from)}
        ${where.length > 0 ? sql`
        WHERE ${and(where)}
        ` : sql``}
        ORDER BY ${order}
    `

    return services
}

export async function getService(serviceId: EntityId) {
        const service = await sql<Service[]>`
        SELECT
            id,
            short_name,
            name,
            description,
            category_id AS category
        FROM service
        WHERE id = ${serviceId}
    `
    return service[0]
}

export async function getServiceFiles(serviceId: EntityId): Promise<Attachment[]> {
    return sql<Attachment[]>`
        SELECT id, name, file, size, 'services/' || service_id || '/' || file AS src
        FROM servicefile WHERE service_id = ${entityId.parse(serviceId)} ORDER BY seq, id
    `
}

export async function revalidateFiles(serviceId: EntityId) {
    updateTag(`services__files__${serviceId}`)
}

export async function createService(_currentState: unknown, formData: FormData): Promise<Partial<Service> & { error?: string }> {
    try {
        await requireAdmin()
        const result = await saveCatalog('service', formData)
        updateTag('services')
        revalidatePath('/', 'layout')
        return result
    } catch (error) {
        return { error: errorMessage(error) }
    }
}

export async function updateService(serviceId: EntityId, _currentState: unknown, formData: FormData): Promise<Partial<Service> & { error?: string }> {
    try {
        await requireAdmin()
        const result = await saveCatalog('service', formData, entityId.parse(serviceId))
        updateTag('services')
        revalidatePath('/', 'layout')
        return result
    } catch (error) {
        return { error: errorMessage(error) }
    }
}

export async function deleteService(serviceId: EntityId) {
    try {
        await requireAdmin()
        const result = await removeCatalog('service', entityId.parse(serviceId))
        updateTag('services')
        revalidatePath('/', 'layout')
        return result
    } catch (error) {
        return { error: errorMessage(error) }
    }
}
