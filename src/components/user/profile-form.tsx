'use client'

import type { MarketplaceUser } from '@/lib/domain'

import { useActionState } from 'react'
import { authClient } from '@/lib/auth-client'

import Alert from '@mui/material/Alert'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'

import { updateUser } from '@/components/user/queries'

export default function ProfileForm({ user }: { user: MarketplaceUser }) {
    const { refetch } = authClient.useSession()
    const [state, dispatch, pending] = useActionState(async (state: unknown, formData: FormData) => {
        const result = await updateUser(user.id, state, formData)
        if (result.success) void refetch()
        return result
    }, { success: true })
    const data = state.data ?? user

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
                    <Button type="submit" variant="contained" color="primary" disabled={pending}>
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
