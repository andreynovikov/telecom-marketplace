'use client'

import type { Attachment } from '@/lib/domain'

import Button from '@mui/material/Button'

import { IconDownload } from '@tabler/icons-react'

import { makeSvgIcon } from '@/theme/icons'

import prettyBytes from 'pretty-bytes'

export default function FileDownload({ file }: { scope: string; file: Attachment }) {
    const href = `/api/files/users/${file.id}`
    return (
        <Button href={href} color="secondary" variant="outlined" size="small" startIcon={makeSvgIcon(IconDownload)} sx={{textTransform: 'none'}}>
            Скачать &lsquo;{file.name}&rsquo; ({prettyBytes(file.size)})
        </Button>
    )
}
