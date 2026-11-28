import { CustomerDashboardLayout } from '@/components/theme/layouts/customer-dashboard'
export default function Layout({ children }: { children: React.ReactNode }) {
    return <CustomerDashboardLayout>{children}</CustomerDashboardLayout>
}
