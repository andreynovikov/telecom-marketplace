'use server'

import { headers } from 'next/headers'
import { z } from 'zod'
import { getAuth } from '@/lib/auth'
import sql from '@/lib/db'
import { createLocalAccount, hashPassword } from '@/lib/server/accounts'
import { checkCaptcha } from '@/lib/server/captcha'
import { errorMessage, formText, requiredText, RequestError } from '@/lib/server/input'

const registrationSchema = z.object({
    email: z.email().max(254),
    password: z.string().min(1).max(1024),
    name: requiredText.max(255),
    phone: formText.optional(),
    confirm: z.string(),
    agreement: z.literal('1'),
    provider: z.literal('1').optional(),
    consumer: z.literal('1').optional(),
}).refine(data => data.password === data.confirm, { message: 'Пароли не совпадают' })

export async function register(formData: FormData): Promise<{ error?: boolean; message?: string; signedIn?: boolean }> {
    const parsed = registrationSchema.safeParse(Object.fromEntries(formData))
    if (!parsed.success) return { error: true, message: errorMessage(parsed.error) }
    const values = parsed.data
    try {
        const proof = await checkCaptcha(formData.get('altcha'))
        const passwordHash = await hashPassword(values.password)
        await sql.begin(async transaction => {
            await transaction`DELETE FROM used_captcha WHERE expires_at <= now()`
            const accepted = await transaction`
                INSERT INTO used_captcha (challenge, expires_at) VALUES (${proof.challenge}, ${proof.expires})
                ON CONFLICT DO NOTHING RETURNING challenge
            `
            if (!accepted.length) throw new RequestError('Проверка уже использована')
            await createLocalAccount(transaction, {
                name: values.name, email: values.email, passwordHash, phone: values.phone,
                provider: Boolean(values.provider), consumer: Boolean(values.consumer),
            })
        })
    } catch (error) {
        return { error: true, message: errorMessage(error) }
    }

    try {
        await getAuth().api.signInEmail({
            headers: await headers(),
            body: { email: values.email, password: values.password },
        })
        return { signedIn: true }
    } catch (error) {
        console.error('New account could not start a session', error instanceof Error ? error.name : typeof error)
        return { signedIn: false }
    }
}
