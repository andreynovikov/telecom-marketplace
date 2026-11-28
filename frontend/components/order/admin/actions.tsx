'use client'

import type { Order } from '@/lib/domain'

import Link from 'next/link'

import { EditIcon, DeleteIcon } from '@/theme/icons'

import { StyledIconButton } from '@/components/theme/pages-sections/vendor-dashboard/styles'

//import { deleteContractor } from '../queries'

export function OrderActions(props: { order: Order }) {
    const { order } = props

    return (
        <>
            <Link href={`orders/${order.id}`}>
                <StyledIconButton>
                    <EditIcon />
                </StyledIconButton>
            </Link>
            {/*
            <StyledIconButton onClick={async () => await deleteContractor(contractor.id)}>
                <DeleteIcon />
            </StyledIconButton>
            */
            }
        </>
    )
}
