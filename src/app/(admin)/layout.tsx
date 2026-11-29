import { redirect } from 'next/navigation'
import { getViewer } from '@/lib/server/viewer'
import { AdminShell } from '@/components/admin/shell'
import './admin.css'

export default async function Layout({ children }: { children: React.ReactNode }) {
    const viewer = await getViewer()
    if (!viewer?.admin) redirect('/login')
    return <AdminShell name={viewer.name} email={viewer.email}>{children}</AdminShell>
}
