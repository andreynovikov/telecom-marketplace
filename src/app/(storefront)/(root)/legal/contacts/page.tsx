import Card from '@mui/material/Card'
import { connection } from 'next/server'

import PageWrapper from '@/components/ui/page-wrapper'

import ContactDetails from './contact-details'
import ContactMap from './contact-map'

export default async function Contacts() {
    await connection()
    return (
        <PageWrapper title="Контакты">
            <Card sx={{ p: 3 }}>
                <ContactDetails />
                <ContactMap apiKey={process.env.YANDEX_MAPS_API_KEY?.trim()} />
            </Card>
        </PageWrapper>
    )
}
