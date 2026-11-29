'use client'

import { useEffect, useActionState, useState } from 'react'
import { useRouter } from 'next/navigation'

import Alert from '@mui/material/Alert'
import Avatar from "@mui/material/Avatar"
import Box from "@mui/material/Box"
import Card from "@mui/material/Card"
import Button from "@mui/material/Button"
import TextField from "@mui/material/TextField"

import { FlexBox } from "@/components/theme/flex-box"
import { Paragraph } from "@/components/theme/Typography"

import { createOrder } from '@/components/order/queries'

import { useCart } from '@/lib/cart'

function Heading({
    number,
    title,
    ...props
}: import('@mui/material/Typography').TypographyProps & { number: number; title: string }) {
    return <FlexBox sx={{ gap: 1.5, alignItems: "center", mb: 3.5 }} {...props}>
        {number ? <Avatar alt={title} sx={{
            width: 32,
            height: 32,
            color: "primary.text",
            backgroundColor: "primary.main"
        }}>
            {number}
        </Avatar> : null}
        <Paragraph sx={{ fontSize: 20 }}>{title}</Paragraph>
    </FlexBox>
}

export default function CheckoutForm() {
    const router = useRouter()
    const { refresh } = useCart()
    const [checkoutKey] = useState(() => crypto.randomUUID())
    const [state, dispatch] = useActionState(createOrder, {success: null})

    useEffect(() => {
        if (state.success && state.data) {
            void refresh()
            router.push(`/checkout/complete?order=${state.data.id}`)
        }
    }, [state, router, refresh])

    return (
        <form action={dispatch}>
            <input type="hidden" name="checkoutKey" value={checkoutKey} />
            <Card sx={{ p: 3, mb: 3 }}>
                <Heading number={0} title="Детали заказа" />

                <Box sx={{ mb: 3 }}>
                    <TextField fullWidth multiline minRows={4} maxRows={15} type="text" name="comment" label="Комментарий к заказу" />
                </Box>

                {typeof state.error === 'string' && <Alert severity="error" sx={{ mb: 2 }}>{state.error}</Alert>}
                <Button type="submit" color="primary" variant="contained">
                    Оформить заказ
                </Button>
            </Card>
        </form>
    )
}
