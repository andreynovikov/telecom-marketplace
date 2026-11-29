import 'server-only'

import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { z } from 'zod'
import sql from '@/lib/db'
import { authenticate, getAccount, hashPassword } from '@/lib/server/accounts'
import { checkCaptcha } from '@/lib/server/captcha'
import { entityId, errorMessage, formText, requiredText, RequestError } from '@/lib/server/input'

const credentialsSchema = z.object({ email: requiredText.max(254), password: z.string().min(1).max(1024) })
const registrationSchema = credentialsSchema.extend({
    email: z.email().max(254),
    name: requiredText.max(255),
    phone: formText.optional(),
    confirm: z.string(),
    agreement: z.literal('1'),
    provider: z.literal('1').optional(),
    consumer: z.literal('1').optional(),
}).refine(data => data.password === data.confirm, { message: 'Пароли не совпадают' })

const { handlers, signIn, signOut, auth } = NextAuth({
    providers: [
        Credentials({
            credentials: { email: {}, password: {} },
            async authorize(credentials) {
                const parsed = credentialsSchema.safeParse(credentials)
                if (!parsed.success) return null
                return authenticate(parsed.data.email, parsed.data.password)
            },
        }),
    ],
    callbacks: {
        jwt({ token, user }) {
            const id = entityId.safeParse(user?.id ?? token.sub ?? (token.data as { id?: number } | undefined)?.id)
            if (!id.success) return null
            // Convert older Auth.js tokens to a subject-only identity.
            return { sub: String(id.data) }
        },
        async session({ session, token }) {
            const profile = await getAccount(entityId.parse(token.sub))
            if (!profile) throw new RequestError('Требуется авторизация', 401)
            return { ...session, user: { ...profile, role: profile.admin ? 'admin' : 'user' } }
        },
    },
})

async function signUp(formData: FormData) {
    try {
        const values = registrationSchema.parse(Object.fromEntries(formData))
        const proof = await checkCaptcha(formData.get('altcha'))
        const password = await hashPassword(values.password)
        await sql.begin(async transaction => {
            await transaction`DELETE FROM used_captcha WHERE expires_at <= now()`
            const accepted = await transaction`
                INSERT INTO used_captcha (challenge, expires_at) VALUES (${proof.challenge}, ${proof.expires})
                ON CONFLICT DO NOTHING RETURNING challenge
            `
            if (!accepted.length) throw new RequestError('Проверка уже использована')
            await transaction`
                INSERT INTO "user" (name, email, password, phone, provider, consumer)
                VALUES (${values.name}, ${values.email}, ${password}, ${values.phone ?? null},
                    ${Boolean(values.provider)}, ${Boolean(values.consumer)})
            `
        })
    } catch (error) {
        return { error: true, message: errorMessage(error) }
    }
    await signIn('credentials', formData)
}

export { handlers, signUp, signIn, signOut, auth }
