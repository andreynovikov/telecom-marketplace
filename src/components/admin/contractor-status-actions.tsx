'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { IconCheck, IconClipboardSearch, IconX } from '@tabler/icons-react'
import { updateContractorStatus } from '@/lib/admin/records'
import { Button, Message } from './ui'

export function ContractorStatusActions({ id, status }: { id: number; status: number }) {
    const router = useRouter()
    const [pending, setPending] = useState(false)
    const [error, setError] = useState<string>()

    async function change(next: number) {
        setPending(true)
        setError(undefined)
        try {
            const result = await updateContractorStatus(id, next)
            if (result.success) router.refresh()
            else setError(result.error ?? 'Не удалось обновить статус.')
        } catch {
            setError('Не удалось обновить статус.')
        } finally {
            setPending(false)
        }
    }

    return <div className="admin-stack" aria-busy={pending}>
        {status !== 2 && <Button variant="outline" disabled={pending} onClick={() => void change(2)}>
            <IconClipboardSearch aria-hidden />{status < 2 ? 'Начать рассмотрение' : 'Вернуть на рассмотрение'}
        </Button>}
        {status !== 16 && <Button disabled={pending} onClick={() => void change(16)}><IconCheck aria-hidden />Подтвердить</Button>}
        {status !== 64 && <Button variant="outline" disabled={pending} onClick={() => void change(64)}><IconX aria-hidden />Отклонить</Button>}
        {pending && <div role="status" className="admin-muted">Обновление статуса…</div>}
        {error && <Message error>{error}</Message>}
    </div>
}
