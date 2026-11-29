import { redirect } from 'next/navigation'
import Card from '@mui/material/Card'

import { H5, Paragraph } from '@/components/theme/Typography'
import DashboardHeader from '@/components/theme/pages-sections/customer-dashboard/dashboard-header'

import ConsumerStatus from '@/components/contractor/consumer-status'
import ProviderStatus from '@/components/contractor/provider-status'
import UserInfo from '@/components/user/info'

import { IconUser } from '@tabler/icons-react'

import { getViewer } from '@/lib/server/viewer'

export default async function Profile() {
    const viewer = await getViewer()
    if (!viewer) redirect('/login')

    return (
        <>
            <DashboardHeader Icon={<IconUser />} title="Мой профиль" buttonText="Редактировать профиль" href="/user/profile/edit" />
            <UserInfo user={viewer} />
            {viewer.provider && <ProviderStatus />}
            {viewer.consumer && (
                <>
                    <ConsumerStatus />
                    {!viewer.position && (
                        <Card sx={{ my: 3, px: 4, py: 2 }}>
                            <H5 sx={{ mb: 0.5, fontWeight: 600 }} color="primary.main">Требуется дополнительная информация</H5>
                            <Paragraph color="grey.600">
                                Необходимо указать должность в профиле пользователя
                            </Paragraph>
                        </Card>
                    )}
                </>
            )}
        </>
    )
}
