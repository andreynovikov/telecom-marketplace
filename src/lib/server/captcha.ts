import 'server-only'

import { createChallenge, extractParams, verifySolution } from 'altcha-lib/v1'
import { z } from 'zod'
import { RequestError } from './input'

function secret() {
    const value = process.env.ALTCHA_HMAC_KEY
    if (!value) throw new Error('ALTCHA_HMAC_KEY is required')
    return value
}

export function issueChallenge() {
    return createChallenge({ hmacKey: secret(), maxNumber: 100000, expires: new Date(Date.now() + 20 * 60 * 1000) })
}

export async function checkCaptcha(value: FormDataEntryValue | null) {
    const badChallenge = () => new RequestError('Ошибка проверки на человечность')
    if (typeof value !== 'string' || value.length > 4096) throw badChallenge()
    const schema = z.object({
        algorithm: z.literal('SHA-256'),
        challenge: z.string().regex(/^[a-f\d]{64}$/),
        number: z.number().int().min(0).max(100000),
        salt: z.string().max(512),
        signature: z.string().regex(/^[a-f\d]{64}$/),
    })
    let payload: z.infer<typeof schema>
    try {
        payload = schema.parse(JSON.parse(Buffer.from(value, 'base64').toString('utf8')))
    } catch {
        throw badChallenge()
    }
    const expires = Number(extractParams(payload).expires) * 1000
    if (!Number.isFinite(expires) || expires <= Date.now() || !await verifySolution(payload, secret()))
        throw badChallenge()
    return { challenge: payload.challenge, expires: new Date(expires) }
}
