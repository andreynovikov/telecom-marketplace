import '@mui/material/styles'
import '@mui/material/Dialog'

declare module '@mui/material/styles' {
    interface PaletteColor {
        100?: string
        500?: string
        600?: string
        800?: string
    }

    interface BreakpointOverrides {
        xxl: true
    }
}

declare module '@mui/material/Dialog' {
    interface DialogPaperSlotPropsOverrides {
        action?: React.ComponentProps<'form'>['action']
    }
}

declare module '@mui/material/Button' {
    interface ButtonPropsColorOverrides {
        dark: true
        orange: true
    }
}
