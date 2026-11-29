import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { runner } from 'node-pg-migrate'

const databaseUrl = process.env.MIGRATION_DATABASE_URL
if (!databaseUrl) throw new Error('MIGRATION_DATABASE_URL is required')

function normaliseSchema(sql: string) {
    return sql.split('\n')
        .filter(line => !/^(?:--|\\|SET |SELECT pg_catalog.set_config|CREATE SCHEMA public;|COMMENT ON SCHEMA public)/.test(line))
        .join('\n').replace(/\n\n+/g, '\n\n').trim()
}

const mode = process.argv[2]
const options = {
    databaseUrl,
    dir: 'db/migrations',
    migrationsTable: 'pgmigrations',
    direction: 'up' as const,
}

if (mode === 'adopt') {
    const url = new URL(databaseUrl)
    const dump = execFileSync('pg_dump', ['--schema-only', '--no-owner', '--no-privileges', '--schema=public'], {
        encoding: 'utf8',
        env: {
            ...process.env,
            PGHOST: url.searchParams.get('host') || decodeURIComponent(url.hostname) || process.env.PGHOST,
            PGPORT: url.searchParams.get('port') || url.port || process.env.PGPORT,
            PGDATABASE: decodeURIComponent(url.pathname.replace(/^\//, '')) || process.env.PGDATABASE,
            PGUSER: url.searchParams.get('user') || decodeURIComponent(url.username) || process.env.PGUSER,
            PGPASSWORD: url.searchParams.get('password') || decodeURIComponent(url.password) || process.env.PGPASSWORD,
            PGSSLMODE: url.searchParams.get('sslmode') ?? process.env.PGSSLMODE ?? 'prefer',
            PGOPTIONS: '-c default_transaction_read_only=on',
        },
    })
    const expected = readFileSync(new URL('../migrations/001_legacy_schema.sql', import.meta.url), 'utf8')
    if (normaliseSchema(dump) !== normaliseSchema(expected))
        throw new Error('Existing schema differs from the baseline. Review the schema before adopting it.')
    await runner({ ...options, count: 1, fake: true })
} else if (!mode) {
    await runner(options)
} else {
    throw new Error('Expected no argument or "adopt"')
}
