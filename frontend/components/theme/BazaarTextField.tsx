import Box from '@mui/material/Box'
import TextField, { type TextFieldProps } from '@mui/material/TextField'

import { H6 } from './Typography'

export default function BazaarTextField({ label, mb, slotProps, ...props }: TextFieldProps & { mb?: number }) {
    return (
        <Box sx={{ mb }}>
            {label && <H6 sx={{ mb: 1, fontSize: 13, color: 'grey.700' }}>{label}</H6>}
            <TextField
                {...props}
                slotProps={{
                    ...slotProps,
                    input: (ownerState) => {
                        const input = typeof slotProps?.input === 'function'
                            ? slotProps.input(ownerState)
                            : slotProps?.input

                        return { ...input, style: { ...input?.style, height: 44 } }
                    },
                }}
            />
        </Box>
    )
}
