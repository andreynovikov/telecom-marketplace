'use client'

import Grid from '@mui/material/Grid'
import { IconMail, IconMapPin, IconPhone } from '@tabler/icons-react'

import IconCard from '@/components/ui/icon-card'
import { address, emails, phone } from '@/lib/settings'

export default function ContactDetails() {
    return (
        <Grid container spacing={2}>
            {emails.map(({ address, description }) => (
                <Grid key={address} size={{ xs: 12, md: 6 }}>
                    <IconCard icon={IconMail} body={description} title={address} />
                </Grid>
            ))}
            <Grid size={{ xs: 12, md: 6 }}>
                <IconCard icon={IconPhone} title={phone} />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
                <IconCard icon={IconMapPin} title={address} />
            </Grid>
        </Grid>
    )
}
