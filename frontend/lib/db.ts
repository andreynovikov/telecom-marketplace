import postgres, { type PendingQuery, type Row, type Sql } from 'postgres'

declare global {
    var __postgresSqlClient: Sql | undefined
}

const sql = process.env.NODE_ENV === 'production'
    ? postgres({ infer: true })
    : globalThis.__postgresSqlClient ??= postgres({ infer: true })

export default sql

type SqlFragment = PendingQuery<Row[]>

export const and = (fragments: SqlFragment[]) => fragments.reduce((left, right) => sql`${left} AND ${right}`)
export const or = (fragments: SqlFragment[]) => fragments.reduce((left, right) => sql`(${left} OR ${right})`)
export const comma = (fragments: SqlFragment[]) => fragments.reduce((left, right) => sql`${left}, ${right}`)
