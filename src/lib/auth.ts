import 'server-only'

import { betterAuth } from 'better-auth'
import { nextCookies } from 'better-auth/next-js'
import { username } from 'better-auth/plugins'
import { Pool } from 'pg'
import { hashPassword, verifyPassword } from '@/lib/server/accounts'

function createAuth() {
    return betterAuth({
        database: new Pool({ connectionString: process.env.DATABASE_URL, max: 5 }),
        secret: process.env.BETTER_AUTH_SECRET ?? process.env.AUTH_SECRET,
        baseURL: process.env.BETTER_AUTH_URL ?? process.env.AUTH_URL ?? 'http://localhost:3000',
        advanced: { database: { generateId: 'serial' } },
        user: {
            fields: { emailVerified: 'email_verified', createdAt: 'created_at', updatedAt: 'updated_at' },
            additionalFields: { admin: { type: 'boolean', input: false, defaultValue: false } },
        },
        session: {
            modelName: 'auth_session',
            expiresIn: 30 * 24 * 60 * 60,
            fields: {
                userId: 'user_id',
                expiresAt: 'expires_at',
                ipAddress: 'ip_address',
                userAgent: 'user_agent',
                createdAt: 'created_at',
                updatedAt: 'updated_at',
            },
        },
        account: {
            modelName: 'auth_account',
            fields: {
                userId: 'user_id',
                accountId: 'account_id',
                providerId: 'provider_id',
                accessToken: 'access_token',
                refreshToken: 'refresh_token',
                idToken: 'id_token',
                accessTokenExpiresAt: 'access_token_expires_at',
                refreshTokenExpiresAt: 'refresh_token_expires_at',
                createdAt: 'created_at',
                updatedAt: 'updated_at',
            },
        },
        verification: {
            modelName: 'auth_verification',
            fields: { expiresAt: 'expires_at', createdAt: 'created_at', updatedAt: 'updated_at' },
        },
        emailAndPassword: {
            enabled: true,
            disableSignUp: true,
            maxPasswordLength: 1024,
            password: { hash: hashPassword, verify: ({ password, hash }) => verifyPassword(password, hash) },
        },
        disabledPaths: ['/is-username-available', '/update-user', '/change-password', '/set-password'],
        plugins: [
            username({
                schema: { user: { fields: { username: 'legacy_login' } } },
                displayUsername: false,
                minUsernameLength: 1,
                maxUsernameLength: 254,
                usernameValidator: value => !value.includes('@'),
            }),
            nextCookies(),
        ],
    })
}

let auth: ReturnType<typeof createAuth> | undefined

export function getAuth() {
    return auth ??= createAuth()
}
