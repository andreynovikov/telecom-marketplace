'use client'

import type { Attachment, EntityId } from '@/lib/domain'

import SortableList, { SortableItem, SortableKnob } from 'react-easy-sort'

import { DragIndicator } from '@mui/icons-material'

import FileUpload from './file-upload'
import { useState, useEffect } from 'react'

import styles from './file-manager.module.css'

const DropTarget = () => {
    return <div className={styles.dropTarget} />
}


export default function FilesManager(props: { scope: string; instance: EntityId; accept?: import('react-dropzone').Accept }) {
    const { scope, instance, accept } = props
    const [files, setFiles] = useState<Attachment[]>([])
    const [slots, setSlots] = useState(1)

    const getFiles = async () => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_FILES}/${scope}/${instance}`)
        const data = await res.json()
        setFiles(data)
    }

    const reorderFiles = async (reordered: Attachment[]) => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_FILES}/reorder/${scope}/${instance}`, {
            method: 'PUT',
            headers: {
                //'Authorization': `Bearer ${session?.user?.access_token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(reordered)
        })
        const data = await res.json()
        setFiles(data)
    }

    const deleteFile = async (file: string) => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_FILES}/${scope}/${instance}/${file}`, {
            method: 'DELETE',
            headers: {
                //'Authorization': `Bearer ${session?.user?.access_token}`
            }
        })
        const data = await res.json()
        setFiles(data)
    }

    useEffect(() => {
        getFiles()
    }, [])

    const onSortEnd = (oldIndex: number, newIndex: number) => {
        if (oldIndex >= 0 && oldIndex < files.length) {
            const reordered = [...files]
            const [item] = reordered.splice(oldIndex, 1)
            reordered.splice(newIndex, 0, item)
            reorderFiles(reordered)
            setFiles(reordered)
        }
    }

    const onUpload = () => {
        getFiles()
        setSlots((slots) => slots + 1)
    }

    const onDelete = (file: Attachment) => {
        deleteFile(file.file)
        setSlots((slots) => slots + 1)
    }

    return (
        <SortableList onSortEnd={onSortEnd} className={styles.list} draggedItemClassName={styles.dragged} dropTarget={<DropTarget />}>
            {files.map((file) => (
                <SortableItem key={file.id}>
                    <div className={styles.item}>
                        <FileUpload current={file} scope={scope} instance={instance} sx={{ pl: 4 }} onDelete={onDelete} accept={accept} />
                        <SortableKnob>
                            <div className={styles.knob}>
                                <DragIndicator />
                            </div>
                        </SortableKnob>
                    </div>
                </SortableItem>
            ))}
            <div key={slots} className={styles.item}>
                <FileUpload scope={scope} instance={instance} onUpload={onUpload} accept={accept} />
            </div>
        </SortableList>
    )
}
