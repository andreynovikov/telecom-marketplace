'use client'

import type { Attachment } from '@/lib/domain'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import LinearProgress from '@mui/material/LinearProgress'

import { useDropzone } from 'react-dropzone'

import { H6, Small } from '@/components/theme/Typography'

function uploadFile(file: File, previous: string, accessToken: string | undefined, onProgress: (progress: number) => void) {
    return new Promise<{ status: number; body: string }>((resolve, reject) => {
        const url = `${process.env.NEXT_PUBLIC_API_FILES}/users`
        const xhr = new XMLHttpRequest()
        xhr.upload.addEventListener('progress', e => onProgress(Math.round(e.loaded / e.total * 100)))
        xhr.addEventListener('load', () => resolve({ status: xhr.status, body: xhr.responseText }))
        xhr.addEventListener('error', () => reject(new Error('File upload failed')))
        xhr.addEventListener('abort', () => reject(new Error('File upload aborted')))
        xhr.open('POST', url, true)
        xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`)
        const formData = new FormData()
        formData.append('file', file)
        if (previous !== '')
            formData.append('previous', previous)
        xhr.send(formData)
    })
}

export default function FileUpload(props: { name: string; current?: Attachment | null; description: string; variants?: React.ReactNode }) {
    const { name, current, description, variants } = props

    const [fileName, setFileName] = useState('')
    const [file, setFile] = useState<File | null>(null)
    const [prevFile, setPrevFile] = useState<File | null>(null)
    const [progress, setProgress] = useState(-1)
    const [fileId, setFileId] = useState<number | null>(null)

    const { data: session } = useSession()

    useEffect(() => {
        if (current) {
            setFileName(current.name)
            setFileId(current.id)
        }
    }, [current])

    const handleChange = (files: File[]) => {
        setFile(files[0] ?? null)
    }

    const {
        getRootProps,
        getInputProps,
        isDragActive
    } = useDropzone({
        onDrop: handleChange,
        multiple: false,
        maxFiles: 1
    });

    useEffect(() => {
        if (file === null)
            return
        if (prevFile !== null &&
            file.name === prevFile.name &&
            file.size === prevFile.size &&
            file.lastModified === prevFile.lastModified &&
            file.type === prevFile.type)
            return

        setPrevFile(file)
        setProgress(0)
        uploadFile(file, fileName, session?.user?.access_token, setProgress)
            .then(({ status, body }) => {
                if (status != 200)
                    throw new Error(body)
                const result = JSON.parse(body)
                setFileId(result.id)
                setFileName(result.name)
                setFile(null)
                setProgress(-1)
            })
            .catch((error) => {
                console.error(error.message)
            })
    }, [file])

    return (
        <Box
            {...getRootProps()}
            sx={{
                py: 4,

                px: {
                    md: 10,
                    xs: 4
                },

                display: "flex",
                minHeight: "200px",
                textAlign: "center",
                alignItems: "center",
                borderRadius: "10px",
                border: "1.5px dashed",
                flexDirection: "column",
                borderColor: "grey.300",
                justifyContent: "center",
                bgcolor: isDragActive ? "grey.200" : "grey.100",
                transition: "all 250ms ease-in-out",
                outline: "none"
            }}>
            <input {...getInputProps()} />

            <H6 sx={{ mb: 1 }} color="grey.600">
                Перетащите сюда {description}
            </H6>

            <Divider sx={{
                "::before, ::after": {
                    borderColor: "grey.300",
                    width: 70
                }
            }}>
                <Small color="text.disabled" sx={{ px: 1 }}>
                    или
                </Small>
            </Divider>

            <Button type="button" variant="outlined" color="info" sx={{
                px: 4,
                mt: 2,
                mb: 4,
                textTransform: "none"
            }}>
                Выберите файл
            </Button>

            <Small color="grey.600" sx={{ mb: 2 }}>{variants}</Small>

            {fileId && <input type="hidden" name={name} value={fileId} />}

            <H6>
                {file ? (
                    <>
                        {file.name}
                        {progress >= 0 && progress < 100 && ` (${progress}%)`}
                    </>
                 ) : (
                    fileName ? <>{fileName}</> : ''
                )}
            </H6>

            {progress >= 0 && progress < 100 && (
                <Box sx={{ pt: 2, width: '100%' }}>
                    <LinearProgress variant="determinate" value={progress} />
                </Box>
            )}
        </Box>
    )
}
