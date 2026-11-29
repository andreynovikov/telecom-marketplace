'use client'

import { useState, useEffect, useActionState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'

import EyeToggleButton from '@/components/theme/pages-sections/sessions/components/eye-toggle-button'
import usePasswordVisible from '@/components/theme/pages-sections/sessions/use-password-visible'
import BazaarTextField from '@/components/theme/BazaarTextField'
import BoxLink from "@/components/theme/pages-sections/sessions/components/box-link";

import { register } from '@/lib/actions'
import { authClient } from '@/lib/auth-client'
import type {} from 'altcha/types/react'

export default function SignUpForm() {
    const [agreement, setAgreement] = useState(false)
    const router = useRouter()
    const { refetch } = authClient.useSession()
    const [result, dispatch, pending] = useActionState(async (_state: unknown, formData: FormData) => {
        const result = await register(formData)
        if (!result.error) {
            if (result.signedIn) await refetch()
            router.push(result.signedIn ? '/login/redirect' : '/login')
        }
        return result
    }, {})
    const { visiblePassword, togglePasswordVisible } = usePasswordVisible()
    const searchParams = useSearchParams()
    const as = searchParams.get('as')

    const inputProps = {
        endAdornment: <EyeToggleButton show={visiblePassword} click={togglePasswordVisible} />
    }

    useEffect(() => {
        void import('altcha').then(() => import('altcha/i18n/ru'))
    }, [])

    return (
        <form action={dispatch}>
            {as === 'provider' && <input type="hidden" name="provider" value="1" />}
            {as === 'consumer' && <input type="hidden" name="consumer" value="1" />}

            <BazaarTextField
                mb={1.5}
                fullWidth
                required
                name="name"
                size="small"
                type="text"
                variant="outlined"
                label="Фамилия Имя Отчество"
                placeholder="Кузнецов Пётр Иванович" />

            <BazaarTextField
                mb={1.5}
                fullWidth
                required
                name="email"
                size="small"
                type="email"
                variant="outlined"
                label="Адрес электронной почты"
                placeholder="example@mail.ru" />

            <BazaarTextField
                mb={1.5}
                fullWidth
                name="phone"
                size="small"
                type="phone"
                variant="outlined"
                label="Контактный телефон"
                placeholder="+7 999 123 45 67" />

            <BazaarTextField
                mb={1.5}
                fullWidth
                required
                size="small"
                name="password"
                label="Пароль"
                variant="outlined"
                autoComplete="on"
                placeholder="*********"
                type={visiblePassword ? "text" : "password"}
                helperText={result?.message} error={Boolean(result?.error)}
                slotProps={{ input: inputProps }} />

            <BazaarTextField
                mb={2}
                fullWidth
                required
                size="small"
                autoComplete="on"
                name="confirm"
                variant="outlined"
                label="Подтвердите пароль"
                placeholder="*********"
                type={visiblePassword ? "text" : "password"}
                slotProps={{ input: inputProps }} />

            <Box sx={{ mb: 2 }}>
                <altcha-widget
                    challenge="/api/captcha/challenge"
                    language="ru"
                    workers={2}
                    />
            </Box>

            <Box sx={{ mb: 2 }}>
                <FormControlLabel
                    control={
                        <Checkbox
                            name="agreement"
                            value={1}
                            checked={agreement}
                            onChange={(event) => setAgreement(event.target.checked)}
                        />}
                    label={
                        <>
                            Нажимая на кнопку вы даёте{' '}
                            <BoxLink target="_blank" href="/legal/personal-data-agreement" title="согласие на обработку персональных данных" />
                        </>
                    } />
            </Box>

            <Button fullWidth type="submit" color="primary" variant="contained" size="large" disabled={!agreement || pending}>
                Зарегистрироваться
            </Button>
        </form>
    )
}
