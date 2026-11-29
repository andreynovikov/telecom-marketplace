'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { Tabs } from 'radix-ui'
import type { AdminListKey } from '@/lib/admin/tables'
import { tables } from '@/lib/admin/tables'
import { loadEditor, saveRecord } from '@/lib/admin/records'
import type { Category } from '@/lib/domain'
import { MutationForm } from './mutation-form'
import { Button, Check, Dialog, DialogContent, Field, Input, Message, Select, Textarea, useAdminOverlay } from './ui'

const MDXEditor = dynamic(() => import('@/components/ui/admin/mdx-editor'), { ssr: false })

export function categoryLabel(category: Category, byId: Map<number, Category>) {
    const names = [category.name]
    const visited = new Set([category.id])
    let parent = category.parent
    while (parent !== null && !visited.has(parent)) {
        const node = byId.get(parent)
        if (!node) break
        names.unshift(node.name)
        visited.add(node.id)
        parent = node.parent
    }
    return names.join(' / ')
}

function DescriptionEditor({ initial }: { initial: string }) {
    const [description, setDescription] = useState(initial)
    const overlay = useAdminOverlay()
    return <div className="admin-span admin-field">
        <span>Описание</span>
        <input type="hidden" name="description" value={description} />
        <Tabs.Root defaultValue="visual">
            <Tabs.List aria-label="Режим редактирования описания" className="admin-editor-tabs">
                <Tabs.Trigger asChild value="visual"><Button variant="outline">Редактор</Button></Tabs.Trigger>
                <Tabs.Trigger asChild value="source"><Button variant="outline">Markdown</Button></Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="visual" className="admin-editor">
                <MDXEditor markdown={description} onChange={setDescription} overlayContainer={overlay} />
            </Tabs.Content>
            <Tabs.Content value="source">
                <Textarea className="adm:w-full" aria-label="Описание в Markdown" rows={8} value={description}
                    onChange={e => setDescription(e.target.value)} />
            </Tabs.Content>
        </Tabs.Root>
    </div>
}

function RecordFields({ list, data, id }: {
    list: AdminListKey; data: Awaited<ReturnType<typeof loadEditor>>; id: number | null
}) {
    const values = data.details ?? {}
    const allCategories = data.categories ?? []
    const byId = new Map(allCategories.map(category => [category.id, category]))
    const name = <Field label={list === 'users' ? 'ФИО' : 'Название'} wide><Input name="name" required defaultValue={values.name} /></Field>

    if (list === 'providers' || list === 'consumers') {
        return <div className="admin-fields">
            {name}
            <Field label="ИНН"><Input name="inn" required inputMode="numeric" pattern="[0-9]{10}|[0-9]{12}" /></Field>
            <Field label="Контактный телефон"><Input name="contact_phone" required type="tel" /></Field>
            <Field label="Юридический адрес" wide><Input name="legal_address" required /></Field>
        </div>
    }
    if (list === 'users') {
        return <div className="admin-fields">
            {name}
            <Field label="Электронная почта" wide><Input name="email" type="email" required defaultValue={values.email} /></Field>
            <Field label="Телефон"><Input name="phone" type="tel" defaultValue={values.phone ?? ''} /></Field>
            <Field label="Должность"><Input name="position" defaultValue={values.position ?? ''} /></Field>
            <Field label={id ? 'Новый пароль' : 'Пароль'} description={id ? 'Оставьте пустым, чтобы сохранить текущий пароль.' : undefined} wide>
                <Input name="password" type="password" required={!id} autoComplete="new-password" />
            </Field>
            <Check name="provider" value="1" label="Представитель поставщика" defaultChecked={values.provider} />
            <Check name="consumer" value="1" label="Представитель заказчика" defaultChecked={values.consumer} />
            <Check name="admin" value="1" label="Администратор" defaultChecked={values.admin} disabled={id === 1} />
            {id === 1 && <input type="hidden" name="admin" value="1" />}
        </div>
    }
    if (list === 'products' || list === 'services') {
        return <div className="admin-fields">
            {list === 'products'
                ? <Field label="Код"><Input name="code" required maxLength={30} defaultValue={values.code} /></Field>
                : <Field label="Краткое название" wide><Input name="short_name" required maxLength={255} defaultValue={values.short_name} /></Field>}
            {list === 'products' && <Field label="Бренд">
                <Select name="brand" required defaultValue={values.brand ?? ''}>
                    <option value="" disabled>Выберите бренд</option>
                    {data.brands?.map(brand => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
                </Select>
            </Field>}
            {name}
            <Field label="Категория" wide>
                <Select name="category" required defaultValue={values.category ?? ''}>
                    <option value="" disabled>Выберите категорию</option>
                    {allCategories.map(category => <option key={category.id} value={category.id}>{categoryLabel(category, byId)}</option>)}
                </Select>
            </Field>
            {list === 'products' && <>
                <Field label="Цена"><Input name="price" type="number" min={0} step={1} required defaultValue={values.price} /></Field>
                <Field label="Склад"><Input name="stock" type="number" min={0} step={1} defaultValue={values.stock ?? ''} /></Field>
                <div className="admin-span"><Check name="add_watermark" value="1" label="Добавлять водяной знак" defaultChecked={values.add_watermark} /></div>
            </>}
            <DescriptionEditor initial={values.description ?? ''} />
        </div>
    }
    return <div className="admin-fields">
        {name}
        {list === 'priceFactors' && <Field label="Коэффициент" wide><Input name="factor" inputMode="decimal" required defaultValue={values.factor} /></Field>}
    </div>
}

export function RecordEditor({ list, id, onClose }: { list: AdminListKey; id: number | null; onClose: () => void }) {
    const [data, setData] = useState<Awaited<ReturnType<typeof loadEditor>> | null>(null)
    useEffect(() => {
        let active = true
        void loadEditor(list, id).then(result => {
            if (active) setData(result)
        }).catch(() => {
            if (active) setData({ error: 'Не удалось загрузить запись.' })
        })
        return () => { active = false }
    }, [list, id])
    const title = id === null ? tables[list].create ?? 'Добавить запись' : 'Редактировать запись'
    return <Dialog.Root open onOpenChange={open => { if (!open) onClose() }}>
        <DialogContent title={title} wide={list === 'products' || list === 'services'}>
            {!data ? <div role="status" className="admin-muted">Загрузка…</div>
                : data.error ? <Message error>{data.error}</Message>
                : <MutationForm action={saveRecord.bind(null, list, id)} onSaved={onClose} dialog>
                    <RecordFields list={list} id={id} data={data} />
                </MutationForm>}
        </DialogContent>
    </Dialog.Root>
}
