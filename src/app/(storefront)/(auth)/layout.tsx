import AuthLayout from '@/components/theme/pages-sections/sessions/layout'

export default function Layout({
    children
}: { children: React.ReactNode }) {
    return <AuthLayout>{children}</AuthLayout>
}
