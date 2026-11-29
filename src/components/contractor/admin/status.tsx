'use client'

import { makeSvgIcon } from '@/theme/icons'

import { IconClipboardPlus, IconClipboardTypography, IconClipboardData, IconClipboardCheck, IconClipboardX } from '@tabler/icons-react'

const providerStatuses: Partial<Record<number, string>> = {
    0: 'новая',
    1: 'обновлённая',
    2: 'на рассмотрении',
    16: 'подтверждённая',
    64: 'отклонённая'
}

const consumerStatuses: Partial<Record<number, string>> = {
    0: 'новый',
    1: 'обновлён',
    2: 'на рассмотрении',
    16: 'подтверждён',
    64: 'отклонён'
}

const statusIcons: Partial<Record<number, React.ElementType>> = {
    0: IconClipboardPlus,
    1: IconClipboardTypography,
    2: IconClipboardData,
    16: IconClipboardCheck,
    64: IconClipboardX
}

const statusColors: Partial<Record<number, import('@mui/material/SvgIcon').SvgIconProps['color']>> = {
    0: 'warning',
    1: 'warning',
    2: 'primary',
    16: 'success',
    64: 'error'
}

export default function ContractorStatus({status, kind, hideText, ...props}: import('@mui/material/SvgIcon').SvgIconProps & { status: number; kind?: number; hideText?: boolean }) {
    const icon = statusIcons[status]
    return (
        <>
            {icon && makeSvgIcon(icon, {
                color: statusColors[status],
                ...(!hideText && { fontSize: 'small', sx: { mr: 0.5, verticalAlign: 'top' } }),
                ...props,
            })}
            {!hideText && (kind === 1 ? providerStatuses[status] : consumerStatuses[status])}
        </>
    )
}
