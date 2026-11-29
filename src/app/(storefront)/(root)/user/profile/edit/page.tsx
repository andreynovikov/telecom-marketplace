import Card from '@mui/material/Card'
import { redirect } from 'next/navigation'

import DashboardHeader from '@/components/theme/pages-sections/customer-dashboard/dashboard-header'

import ProfileForm from '@/components/user/profile-form'
import { getViewer } from '@/lib/server/viewer'

import { IconUser } from '@tabler/icons-react'

export default async function ProfileEdit() {
    const viewer = await getViewer()
    if (!viewer) redirect('/login')

    return (
        <>
            <DashboardHeader Icon={<IconUser />} href="/user/profile" title="Редактирование профиля" buttonText="Вернуться в профиль" />
            <Card sx={{ p: 3 }}>
                <ProfileForm user={viewer} />
            </Card>
        </>
    )
}
