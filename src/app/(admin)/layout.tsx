import { redirect } from 'next/navigation'
import { getViewer } from '@/lib/server/viewer'
import VendorDashboardLayout from '@/components/theme/layouts/vendor-dashboard'

const Layout = async ({ children }: { children: React.ReactNode }) => {
    if (!(await getViewer())?.admin) redirect('/login')
    return <VendorDashboardLayout>{children}</VendorDashboardLayout>
}

export default Layout
