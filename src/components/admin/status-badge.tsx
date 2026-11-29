import { consumerStatuses, orderStatuses, providerStatuses } from '@/lib/admin/tables'
import { Badge } from './ui'

export function StatusBadge({ list, status }: { list: 'orders' | 'providers' | 'consumers'; status: number }) {
    const labels = list === 'orders' ? orderStatuses : list === 'providers' ? providerStatuses : consumerStatuses
    const tone = status === 16 || status === 16384 ? 'green' : status === 64 || status === 8192 ? 'red'
        : status === 2 || list === 'orders' && status === 1 ? 'blue' : 'yellow'
    return <Badge tone={tone}>{labels[status] ?? 'Статус ' + status}</Badge>
}
