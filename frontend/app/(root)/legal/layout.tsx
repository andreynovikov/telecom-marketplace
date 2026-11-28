import Container from '@mui/material/Container'

export default function LegalLayout({children}: { children: React.ReactNode }) {
    return (
        <Container sx={{ maxWidth: "lg" }}>{children}</Container>
    )
}
