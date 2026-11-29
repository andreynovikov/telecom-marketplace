'use client'

import { Button, Message } from '@/components/admin/ui'

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
    return <div className="admin-stack">
        <Message error>Не удалось загрузить страницу.</Message>
        <div><Button onClick={reset}>Попробовать снова</Button></div>
    </div>
}
