import { inter } from '@/theme/font'

export const metadata = { title: 'SI-Telecom' }

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="ru" suppressHydrationWarning>
            <body className={inter.className}>{children}</body>
        </html>
    )
}
