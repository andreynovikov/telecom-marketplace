'use client'

import { useMemo, useState, type CSSProperties } from 'react'
import { useRouter } from 'next/navigation'
import { DndProvider } from 'react-dnd'
import { getBackendOptions, MultiBackend, Tree, type NodeModel, type DropOptions } from '@minoru/react-dnd-treeview'
import { IconArrowDown, IconArrowUp, IconChevronDown, IconChevronRight, IconDots, IconEdit, IconFolder, IconFolderPlus, IconPlus, IconArrowRight, IconTrash } from '@tabler/icons-react'
import type { Category } from '@/lib/domain'
import type { AdminAction } from '@/lib/admin/records'
import * as products from '@/components/product/category/queries'
import * as services from '@/components/service/category/queries'
import { categoryLabel } from './record-editor'
import { MutationForm } from './mutation-form'
import { PageHeading } from './page-heading'
import { Button, Confirm, Dialog, DialogContent, DropdownMenu, Field, Input, MenuContent, MenuItem, Message, Select } from './ui'

type Mode = 'products' | 'services'
type ActiveDialog =
    | { type: 'edit'; category?: Category; parent?: number }
    | { type: 'move'; category: Category }
    | { type: 'remove'; category: Category }

const root = 'root'

function includesAncestor(category: Category, ancestor: number, byId: Map<number, Category>) {
    const visited = new Set<number>()
    let current: Category | undefined = category
    while (current && !visited.has(current.id)) {
        if (current.id === ancestor) return true
        visited.add(current.id)
        current = current.parent === null ? undefined : byId.get(current.parent)
    }
    return false
}

export function CategoryTree({ mode, categories }: { mode: Mode; categories: Category[] }) {
    const router = useRouter()
    const [dialog, setDialog] = useState<ActiveDialog | null>(null)
    const [pending, setPending] = useState(false)
    const [error, setError] = useState<string>()
    const [deleteError, setDeleteError] = useState<string>()
    const byId = useMemo(() => new Map(categories.map(category => [category.id, category])), [categories])
    const parents = useMemo(() => new Set(categories.map(category => category.parent)), [categories])
    const nodes = useMemo<NodeModel<Category>[]>(() => categories.map(category => ({
        id: category.id, text: category.name, parent: category.parent ?? root, droppable: true, data: category,
    })), [categories])
    const actions = mode === 'products' ? products : services
    const title = mode === 'products' ? 'Категории товаров' : 'Категории услуг'

    async function move(id: number, parent: number | null, before?: number): Promise<AdminAction> {
        const form = new FormData()
        form.set('parent', parent === null ? 'null' : String(parent))
        if (before !== undefined) form.set('before', String(before))
        const result = await actions.updateCategory(id, {}, form)
        return result.error ? { error: result.error } : { success: true }
    }

    async function moveNow(id: number, parent: number | null, before?: number) {
        setPending(true)
        setError(undefined)
        try {
            const result = await move(id, parent, before)
            if (result.success) router.refresh()
            else setError(result.error ?? 'Не удалось переместить категорию.')
        } catch {
            setError('Не удалось переместить категорию.')
        } finally {
            setPending(false)
        }
    }

    function drop(tree: NodeModel<Category>[], options: DropOptions<Category>) {
        if (pending || typeof options.dragSourceId !== 'number') return
        const moved = tree.find(node => node.id === options.dragSourceId)
        if (!moved) return
        const siblings = tree.filter(node => node.parent === moved.parent)
        const next = siblings[siblings.indexOf(moved) + 1]?.id
        void moveNow(options.dragSourceId, typeof moved.parent === 'number' ? moved.parent : null, typeof next === 'number' ? next : -1)
    }

    async function remove(category: Category) {
        setPending(true)
        setDeleteError(undefined)
        try {
            const result = await actions.deleteCategory(category.id)
            if (typeof result === 'number') {
                setDialog(null)
                router.refresh()
            } else setDeleteError(result.error ?? 'Не удалось удалить категорию.')
        } catch {
            setDeleteError('Не удалось удалить категорию.')
        } finally {
            setPending(false)
        }
    }

    return <>
        <PageHeading title={title} action={<Button onClick={() => setDialog({ type: 'edit' })}><IconPlus aria-hidden />Добавить категорию</Button>} />
        <section className="admin-card admin-section" aria-label={title} aria-busy={pending}>
            {error && <Message error>{error}</Message>}
            {nodes.length ? <DndProvider backend={MultiBackend} options={getBackendOptions()}>
                <Tree rootId={root} tree={nodes} onDrop={drop} sort={false} insertDroppableFirst={false}
                    canDrag={() => !pending}
                    canDrop={(_tree, { dragSource, dropTarget, dropTargetId }) => {
                        if (pending || !dragSource?.data) return false
                        if (dropTarget?.data && includesAncestor(dropTarget.data, dragSource.data.id, byId)) return false
                        if (dragSource.parent === dropTargetId) return true
                    }}
                    dropTargetOffset={6}
                    placeholderRender={(_node, { depth }) => <div className="admin-tree-placeholder" style={{ marginInlineStart: depth * 20 }} />}
                    dragPreviewRender={({ item }) => <div className="admin-card admin-tree-row">{item.text}</div>}
                    classes={{ root: 'admin-tree-list', listItem: 'admin-tree-item', draggingSource: 'admin-tree-dragging', dropTarget: 'admin-tree-target' }}
                    render={(node, { depth, isOpen, onToggle }) => {
                        const category = node.data!
                        const siblings = categories.filter(item => item.parent === category.parent)
                        const index = siblings.findIndex(item => item.id === category.id)
                        const hasChildren = parents.has(category.id)
                        return <div className="admin-tree-row" style={{ paddingInlineStart: 7 + depth * 20 } as CSSProperties}>
                            {hasChildren ? <Button variant="ghost" size="icon" aria-expanded={isOpen}
                                aria-label={(isOpen ? 'Свернуть ' : 'Развернуть ') + category.name} onClick={onToggle}>
                                {isOpen ? <IconChevronDown /> : <IconChevronRight />}
                            </Button> : <IconFolder className="admin-tree-leaf" size={16} aria-hidden />}
                            <span>{category.name}</span>
                            <DropdownMenu.Root>
                                <DropdownMenu.Trigger asChild>
                                    <Button variant="ghost" size="icon" disabled={pending} aria-label={'Действия: ' + category.name}><IconDots /></Button>
                                </DropdownMenu.Trigger>
                                <MenuContent>
                                    <MenuItem onSelect={() => setDialog({ type: 'edit', category })}><IconEdit />Редактировать</MenuItem>
                                    <MenuItem onSelect={() => setDialog({ type: 'edit', parent: category.id })}><IconFolderPlus />Добавить подкатегорию</MenuItem>
                                    <MenuItem onSelect={() => setDialog({ type: 'move', category })}><IconArrowRight />Переместить</MenuItem>
                                    <MenuItem disabled={index <= 0} onSelect={() => void moveNow(category.id, category.parent, siblings[index - 1]?.id)}>
                                        <IconArrowUp />Переместить выше
                                    </MenuItem>
                                    <MenuItem disabled={index >= siblings.length - 1} onSelect={() => void moveNow(category.id, category.parent, siblings[index + 2]?.id ?? -1)}>
                                        <IconArrowDown />Переместить ниже
                                    </MenuItem>
                                    <MenuItem danger onSelect={() => { setDeleteError(undefined); setDialog({ type: 'remove', category }) }}>
                                        <IconTrash />Удалить
                                    </MenuItem>
                                </MenuContent>
                            </DropdownMenu.Root>
                        </div>
                    }}
                />
            </DndProvider> : <p className="admin-muted">Категорий пока нет.</p>}
        </section>
        {dialog?.type === 'edit' && <Dialog.Root open onOpenChange={open => { if (!open) setDialog(null) }}>
            <DialogContent title={dialog.category ? 'Редактировать категорию' : 'Добавить категорию'}>
                <MutationForm dialog onSaved={() => setDialog(null)} action={async (state, data) => {
                    const result = dialog.category ? await actions.updateCategory(dialog.category.id, state, data)
                        : await actions.createCategory(state, data)
                    return result.error ? { error: result.error } : { success: true }
                }}>
                    {!dialog.category && <input type="hidden" name="parent" value={dialog.parent ?? ''} />}
                    <Field label="Название"><Input required name="name" maxLength={255} defaultValue={dialog.category?.name} /></Field>
                </MutationForm>
            </DialogContent>
        </Dialog.Root>}
        {dialog?.type === 'move' && <Dialog.Root open onOpenChange={open => { if (!open) setDialog(null) }}>
            <DialogContent title="Переместить категорию" description={dialog.category.name}>
                <MutationForm dialog onSaved={() => setDialog(null)} action={async (_state, data) => {
                    const parent = data.get('parent')
                    return move(dialog.category.id, parent === 'null' ? null : Number(parent), -1)
                }}>
                    <Field label="Родительская категория">
                        <Select name="parent" defaultValue={dialog.category.parent ?? 'null'}>
                            <option value="null">Верхний уровень</option>
                            {categories.filter(category => !includesAncestor(category, dialog.category.id, byId)).map(category =>
                                <option key={category.id} value={category.id}>{categoryLabel(category, byId)}</option>)}
                        </Select>
                    </Field>
                </MutationForm>
            </DialogContent>
        </Dialog.Root>}
        {dialog?.type === 'remove' && <Confirm open onOpenChange={open => { if (!open && !pending) setDialog(null) }}
            title="Удалить категорию?" description={dialog.category.name} pending={pending} error={deleteError}
            onConfirm={() => void remove(dialog.category)} />}
    </>
}
