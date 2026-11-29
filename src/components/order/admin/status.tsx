'use client'

import { makeSvgIcon } from '@/theme/icons'

import { IconFileImport, IconFileDots, IconFileX, IconFileCheck } from '@tabler/icons-react'

import { statuses } from '.'

const statusIcons: Partial<Record<number, React.ElementType>> = {
    0: IconFileImport,
    1: IconFileDots,
    8192: IconFileX,
    16384: IconFileCheck
}

const statusColors: Partial<Record<number, import('@mui/material/SvgIcon').SvgIconProps['color']>> = {
    0: 'warning',
    1: 'primary',
    8192: 'disabled',
    16384: 'success'
}

export default function OrderStatus({status, hideText, ...props}: import('@mui/material/SvgIcon').SvgIconProps & { status: number; hideText?: boolean }) {
    const icon = statusIcons[status]
    return (
        <>
            {icon && makeSvgIcon(icon, {
                color: statusColors[status],
                ...(!hideText && { fontSize: 'small', sx: { mr: 0.5, verticalAlign: 'top' } }),
                ...props,
            })}
            {!hideText && statuses[status]}
        </>
    )
}
