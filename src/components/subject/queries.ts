'use server'

import sql from '@/lib/db'
import type { EntityId, Subject } from '@/lib/domain'
import { entityId } from '@/lib/server/input'

export async function getSubjects() {
    return sql<Subject[]>`SELECT code, name FROM subject ORDER BY code`
}

export async function getSubject(code: EntityId) {
    return (await sql<Subject[]>`SELECT code, name FROM subject WHERE code = ${entityId.parse(code)}`)[0]
}
