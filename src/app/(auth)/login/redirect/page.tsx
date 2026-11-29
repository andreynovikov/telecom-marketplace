import { redirect } from 'next/navigation'
import { getViewer } from '@/lib/server/viewer'

export default async function LoginRedirect() {
    const viewer = await getViewer()
    if (!viewer) redirect('/login')
    redirect(viewer.admin ? '/admin/contractors/providers' : '/user/profile')
}
