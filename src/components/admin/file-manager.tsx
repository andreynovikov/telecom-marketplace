'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { IconArrowDown, IconArrowUp, IconFile, IconGripVertical, IconReplace, IconTrash, IconUpload } from '@tabler/icons-react'
import SortableList, { SortableItem, SortableKnob } from 'react-easy-sort'
import { useDropzone } from 'react-dropzone'
import prettyBytes from 'pretty-bytes'
import type { Attachment } from '@/lib/domain'
import { Button, Confirm, Dialog, DialogContent, Message } from './ui'

type Scope = 'products' | 'services'

function message(error: unknown) {
    return error instanceof Error ? error.message : 'Не удалось выполнить операцию с файлом.'
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
    const response = await fetch(url, options)
    const data = await response.json()
    if (!response.ok) throw new Error(data.msg ?? 'Не удалось выполнить операцию с файлом.')
    return data
}

function upload(url: string, file: File, previous: number | undefined, onProgress: (value: number) => void) {
    return new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest()
        xhr.upload.addEventListener('progress', event => {
            if (event.lengthComputable) onProgress(Math.round(event.loaded / event.total * 100))
        })
        xhr.addEventListener('load', () => {
            if (xhr.status >= 200 && xhr.status < 300) resolve()
            else reject(new Error(xhr.response?.msg ?? 'Не удалось загрузить файл.'))
        })
        xhr.addEventListener('error', () => reject(new Error('Не удалось загрузить файл.')))
        xhr.addEventListener('abort', () => reject(new Error('Загрузка прервана.')))
        xhr.open('POST', url)
        xhr.responseType = 'json'
        const form = new FormData()
        form.set('file', file)
        if (previous !== undefined) form.set('previous', String(previous))
        xhr.send(form)
    })
}

function FileTarget({ image, disabled, current, onFile, onReject }: {
    image: boolean; disabled: boolean; current?: Attachment; onFile: (file: File) => void; onReject: () => void
}) {
    const dropzone = useDropzone({
        accept: image ? { 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'] } : undefined,
        multiple: false, maxFiles: 1, disabled, noClick: true, noKeyboard: true,
        onDropAccepted: files => { if (files[0]) onFile(files[0]) },
        onDropRejected: onReject,
    })
    return <div {...dropzone.getRootProps()} className={current ? 'admin-file-actions' : 'admin-drop'} data-active={dropzone.isDragActive}>
        <input {...dropzone.getInputProps()} aria-label={current ? 'Выбрать файл для замены' : 'Выбрать файл для загрузки'} />
        <Button variant="outline" onClick={dropzone.open} disabled={disabled}>
            {current ? <IconReplace aria-hidden /> : <IconUpload aria-hidden />}
            {current ? 'Заменить' : 'Загрузить файл'}
        </Button>
        {!current && <span className="admin-muted adm:ms-2">{image ? 'JPEG или PNG, можно перетащить сюда' : 'Можно перетащить файл сюда'}</span>}
    </div>
}

function FileManager({ scope, id }: { scope: Scope; id: number }) {
    const router = useRouter()
    const endpoint = '/api/files/' + scope + '/' + id
    const image = scope === 'products'
    const [files, setFiles] = useState<Attachment[] | null>(null)
    const [error, setError] = useState<string>()
    const [pending, setPending] = useState(false)
    const [progress, setProgress] = useState<number>()
    const [removing, setRemoving] = useState<Attachment | null>(null)
    const [deleteError, setDeleteError] = useState<string>()

    useEffect(() => {
        let active = true
        void request<Attachment[]>(endpoint).then(data => {
            if (active) setFiles(data)
        }).catch(error => {
            if (active) {
                setError(message(error))
                setFiles([])
            }
        })
        return () => { active = false }
    }, [endpoint])

    async function changeFile(file: File, previous?: number) {
        setError(undefined)
        setPending(true)
        setProgress(0)
        try {
            await upload(endpoint, file, previous, setProgress)
            setFiles(await request<Attachment[]>(endpoint))
            router.refresh()
        } catch (error) {
            setError(message(error))
        } finally {
            setProgress(undefined)
            setPending(false)
        }
    }

    async function reorder(from: number, to: number) {
        if (!files || pending || from === to || !files[from] || !files[to]) return
        const reordered = [...files]
        const [item] = reordered.splice(from, 1)
        reordered.splice(to, 0, item)
        setError(undefined)
        setPending(true)
        try {
            setFiles(await request<Attachment[]>(endpoint, {
                method: 'PUT', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(reordered.map(file => file.id)),
            }))
            router.refresh()
        } catch (error) {
            setError(message(error))
        } finally {
            setPending(false)
        }
    }

    async function remove(file: Attachment) {
        setDeleteError(undefined)
        setPending(true)
        try {
            setFiles(await request<Attachment[]>(endpoint + '/' + file.id, { method: 'DELETE' }))
            setRemoving(null)
            router.refresh()
        } catch (error) {
            setDeleteError(message(error))
        } finally {
            setPending(false)
        }
    }

    const reject = () => setError(image ? 'Выберите изображение JPEG или PNG.' : 'Выберите один файл.')
    if (files === null) return <div role="status" className="admin-muted">Загрузка файлов…</div>
    return <div className="admin-stack">
        {error && <Message error>{error}</Message>}
        {progress !== undefined && <div role="status"><progress value={progress} max={100} aria-label="Загрузка файла" /> {progress}%</div>}
        <FileTarget image={image} disabled={pending} onFile={file => void changeFile(file)} onReject={reject} />
        {files.length ? <SortableList as="ul" className="admin-item-list" allowDrag={!pending}
            onSortEnd={(from, to) => void reorder(from, to)}>
            {files.map((file, index) => {
                const url = image ? '/media' + file.src : '/files/' + file.src
                return <SortableItem key={file.id}><li>
                    <div className="admin-file-preview">
                        <SortableKnob><span className="admin-file-knob" aria-hidden><IconGripVertical /></span></SortableKnob>
                        {image
                            // eslint-disable-next-line @next/next/no-img-element
                            ? <img src={url} alt="" width={46} height={40} />
                            : <IconFile size={20} aria-hidden />}
                        <div>
                            <a className="admin-record-link" href={url} target="_blank" rel="noreferrer">{file.name || file.file}</a>
                            {file.size > 0 && <div className="admin-muted">{prettyBytes(file.size)}</div>}
                        </div>
                    </div>
                    <div className="admin-file-actions">
                        <FileTarget image={image} disabled={pending} current={file} onFile={next => void changeFile(next, file.id)} onReject={reject} />
                        <Button variant="ghost" size="icon" aria-label="Переместить файл выше" disabled={pending || index === 0}
                            onClick={() => void reorder(index, index - 1)}><IconArrowUp /></Button>
                        <Button variant="ghost" size="icon" aria-label="Переместить файл ниже" disabled={pending || index === files.length - 1}
                            onClick={() => void reorder(index, index + 1)}><IconArrowDown /></Button>
                        <Button variant="ghost" size="icon" aria-label="Удалить файл" disabled={pending}
                            onClick={() => { setDeleteError(undefined); setRemoving(file) }}><IconTrash /></Button>
                    </div>
                </li></SortableItem>
            })}
        </SortableList> : <div className="admin-muted">Файлов пока нет.</div>}
        <Confirm open={Boolean(removing)} onOpenChange={open => { if (!open && !pending) setRemoving(null) }}
            title="Удалить файл?" description={removing?.name || removing?.file || ''}
            pending={pending} error={deleteError} onConfirm={() => { if (removing) void remove(removing) }} />
    </div>
}

export function FileManagerDialog({ scope, id, onClose }: { scope: Scope; id: number; onClose: () => void }) {
    return <Dialog.Root open onOpenChange={open => { if (!open) onClose() }}>
        <DialogContent title={scope === 'products' ? 'Изображения товара' : 'Вложения услуги'} wide>
            <FileManager scope={scope} id={id} />
        </DialogContent>
    </Dialog.Root>
}
