import { z } from 'zod'

export class RequestError extends Error {
    constructor(message: string, readonly status = 400) {
        super(message)
    }
}

export const entityId = z.union([
    z.number(),
    z.string().regex(/^\d+$/).transform(Number),
]).pipe(z.number().int().positive().max(2147483647))

export const requiredText = z.string().trim().min(1, 'Заполните обязательное поле')
export const formText = z.string().trim().transform(value => value || null)
export const formId = z.union([entityId, z.literal(''), z.literal('null'), z.null()])
    .transform(value => typeof value === 'number' ? value : null)

export function errorMessage(error: unknown) {
    if (error instanceof RequestError) return error.message
    if (error instanceof z.ZodError) return error.issues[0]?.message ?? 'Некорректные данные'
    if (error && typeof error === 'object' && 'code' in error) {
        if (error.code === '23505') return 'Такая запись уже существует'
        if (error.code === '23503') return 'Запись связана с другими данными'
    }
    console.error('Marketplace operation failed', error instanceof Error ? error.name : typeof error)
    return 'Не удалось выполнить операцию'
}
