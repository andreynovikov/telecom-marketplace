import 'server-only'

import postgres, { type PendingQuery, type Row, type Sql } from 'postgres'

declare global {
    var __postgresSqlClient: Sql | undefined
}

function openDatabase() {
    const url = process.env.DATABASE_URL
    const options = { infer: true, connection: { timezone: process.env.DATABASE_TIME_ZONE ?? 'Europe/Moscow' } }
    return url ? postgres(url, options) : postgres(options)
}

const sql = process.env.NODE_ENV === 'production'
    ? openDatabase()
    : globalThis.__postgresSqlClient ??= openDatabase()

export default sql

type SqlFragment = PendingQuery<Row[]>

export const and = (fragments: SqlFragment[]) => fragments.reduce((left, right) => sql`${left} AND ${right}`)
export const or = (fragments: SqlFragment[]) => fragments.reduce((left, right) => sql`(${left} OR ${right})`)
export const comma = (fragments: SqlFragment[]) => fragments.reduce((left, right) => sql`${left}, ${right}`)
