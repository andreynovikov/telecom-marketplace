import { notFound } from 'next/navigation'
import Container from '@mui/material/Container'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import Stack from '@mui/material/Stack'

import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'

import PageWrapper from '@/components/ui/page-wrapper'

import { IconPaperclip } from '@tabler/icons-react'

import { getService, getServiceFiles } from '@/components/service/queries'

import prettyBytes from 'pretty-bytes'

import styles from '@/components/ui/admin/mdx-editor.module.css'

export default async function Service(props: { params: Promise<{ id: string }> }) {
    const params = await props.params
    const { id } = params
    const service = await getService(id)
    if (!service) notFound()
    const files = await getServiceFiles(id)

    return (
        <Container sx={{ maxWidth: "lg" }}>
            <PageWrapper title={service.name}>
                <Card sx={{ p: 3 }} className={styles.prose}>
                    <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                        {service.description}
                    </Markdown>
                </Card>
                {files && (
                    <Stack spacing={1} sx={{ p: 3 }}>
                        {files.map((file) => (
                            <div key={file.id}>
                                <IconPaperclip size={16} color="grey" />
                                {' '}
                                <a href={`/files/${file.src}`}>{file.name}</a>
                                {' '}
                                <Typography component="span" sx={{ color: "grey" }}>({prettyBytes(file.size)})</Typography>
                            </div>
                        ))}
                    </Stack>
                )}
            </PageWrapper>
        </Container>
    )
}
