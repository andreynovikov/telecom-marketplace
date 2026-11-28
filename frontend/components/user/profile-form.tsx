'use client'

import type { MarketplaceUser } from '@/lib/domain'

import { useState, useEffect, useActionState } from 'react'
import { useSession } from 'next-auth/react'

import Alert from '@mui/material/Alert'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'

import { getUser, updateUser } from '@/components/user/queries'

export default function ProfileForm() {
    const [userId, setUserId] = useState<number>()
    const [data, setData] = useState<Partial<MarketplaceUser>>({})

    const updateUserWithId = (state: unknown, formData: FormData) =>
        userId ? updateUser(userId, state, formData) : Promise.resolve({ success: false })

    const [state, dispatch] = useActionState(updateUserWithId, { success: true })
    const { data: session, update: updateSession } = useSession()

    useEffect(() => {
        if (session?.user)
            setUserId(session.user.id)
    }, [session])

    useEffect(() => {
        if (state.success && userId)
            getUser(userId).then((result) => {
                setData(result)
                updateSession({ ...session, user: { ...session?.user, ...result } })
            })
    }, [state, userId])

    return (
        <form action={dispatch}>
            <Grid container spacing={3}>
                <Grid size={{ md: 6, xs: 12 }}>
                    <TextField
                        fullWidth
                        required
                        name="name"
                        type="text"
                        label="ФИО"
                        defaultValue={data.name}
                        slotProps={{ inputLabel: { shrink: !!data.name ? true : undefined } }} />
                </Grid>

                <Grid size={{ md: 6, xs: 12 }}>
                    <TextField
                        fullWidth
                        required
                        name="email"
                        type="email"
                        label="Электронная почта"
                        defaultValue={data.email}
                        slotProps={{ inputLabel: { shrink: !!data.email ? true : undefined } }} />
                </Grid>

                <Grid size={{ md: 6, xs: 12 }}>
                    <TextField
                        fullWidth
                        name="phone"
                        type="text"
                        label="Контактный телефон"
                        defaultValue={data.phone}
                        slotProps={{ inputLabel: { shrink: !!data.phone ? true : undefined } }} />
                </Grid>

                <Grid size={{ md: 6, xs: 12 }}>
                    <TextField
                        fullWidth
                        name="position"
                        type="text"
                        label="Должность в компании"
                        defaultValue={data.position}
                        slotProps={{ inputLabel: { shrink: !!data.position ? true : undefined } }} />
                </Grid>

                <Grid size={12}>
                    <Button type="submit" variant="contained" color="primary">
                        Сохранить
                    </Button>
                    {!state.success && (
                        <Alert severity="error" sx={{ my: 1 }}>{JSON.stringify(state)}</Alert>
                    )}
                </Grid>
            </Grid>
        </form>
    )
}
