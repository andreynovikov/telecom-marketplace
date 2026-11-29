'use client'

import { useEffect, useActionState } from 'react'

import Button from "@mui/material/Button"

import EyeToggleButton from "../components/eye-toggle-button"
import BazaarTextField from "@/components/theme/BazaarTextField"

import usePasswordVisible from "../use-password-visible"

import { login } from '@/lib/actions'

const LoginPageView = ({ closeDialog }: { closeDialog?: () => void }) => {
    const [result, dispatch] = useActionState(login, {})
    const { visiblePassword, togglePasswordVisible } = usePasswordVisible()

    useEffect(() => {
        if (result === undefined)
            closeDialog?.()
    }, [result])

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

        <Button fullWidth type="submit" color="primary" variant="contained" size="large">
            Войти
        </Button>
    </form>
}

export default LoginPageView
