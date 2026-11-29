'use client'

import { startTransition, useActionState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import type { AdminAction } from '@/lib/admin/records'
import { Button, Dialog, Message } from './ui'

export function MutationForm({ action, children, onSaved, dialog }: {
    action: (state: AdminAction, form: FormData) => Promise<AdminAction>
    children: ReactNode
    onSaved?: () => void
    dialog?: boolean
}) {
    const router = useRouter()
    const [state, dispatch, pending] = useActionState(async (current: AdminAction, form: FormData) => {
        try {
            const result = await action(current, form)
            if (result.success) {
                onSaved?.()
                router.refresh()
            }
            return result
        } catch {
            return { error: 'Не удалось сохранить изменения. Повторите попытку.' }
        }
    }, {})
    const errors = Object.values(state.errors ?? {}).flatMap(error => error ?? [])
    return <form aria-busy={pending} onSubmit={event => {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        startTransition(() => dispatch(form))
    }}>
        <fieldset disabled={pending} className="admin-form-fields">{children}</fieldset>
        {(state.error || errors.length > 0) && <Message error>{state.error ?? errors.join(' · ')}</Message>}
        {state.success && !dialog && <Message>Изменения сохранены.</Message>}
        <div className="admin-dialog-footer">
            {dialog && <Dialog.Close asChild><Button variant="outline" disabled={pending}>Отмена</Button></Dialog.Close>}
            <Button type="submit" disabled={pending}>{pending ? 'Сохранение…' : 'Сохранить'}</Button>
        </div>
    </form>
}
