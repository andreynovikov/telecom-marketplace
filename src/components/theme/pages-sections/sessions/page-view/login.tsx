'use client'

import { useActionState } from 'react'
import { useRouter } from 'next/navigation'

import Button from "@mui/material/Button"

import EyeToggleButton from "../components/eye-toggle-button"
import BazaarTextField from "@/components/theme/BazaarTextField"

import usePasswordVisible from "../use-password-visible"

import { signInLocal } from '@/lib/auth-client'

const LoginPageView = ({ closeDialog }: { closeDialog?: () => void }) => {
    const router = useRouter()
    const [result, dispatch, pending] = useActionState(async (_state: unknown, formData: FormData) => {
        const result = await signInLocal(formData)
        if (!result.error) {
            closeDialog?.()
            router.push('/login/redirect')
        }
        return result
    }, {})
    const { visiblePassword, togglePasswordVisible } = usePasswordVisible()

    return <form action={dispatch}>
        <BazaarTextField
            mb={1.5}
            fullWidth
            required
            name="email"
            size="small"
            type="text"
            variant="outlined"
            label="Адрес электронной почты"
            placeholder="example@mail.ru" />

        <BazaarTextField
            mb={2}
            fullWidth
            required
            size="small"
            name="password"
            label="Пароль"
            autoComplete="on"
            variant="outlined"
            placeholder="*********"
            type={visiblePassword ? "text" : "password"}
            helperText={result?.message} error={Boolean(result?.error)}
            slotProps={{ input: {
                endAdornment: <EyeToggleButton show={visiblePassword} click={togglePasswordVisible} />
            } }} />

        <Button fullWidth type="submit" color="primary" variant="contained" size="large" disabled={pending}>
            Войти
        </Button>
    </form>
}

export default LoginPageView
