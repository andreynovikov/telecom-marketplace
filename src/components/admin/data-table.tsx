'use client'

import { useMemo, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
    type ColumnDef, FlexRender, columnFilteringFeature, rowPaginationFeature, rowSortingFeature, tableFeatures, useTable,
} from '@tanstack/react-table'
import {
    IconArrowDown, IconArrowUp, IconArrowsSort, IconChevronLeft, IconChevronRight, IconDots, IconEdit,
    IconExternalLink, IconFilter, IconPaperclip, IconPlus, IconSearch, IconTrash,
} from '@tabler/icons-react'
import {
    adminListHref, money, pageSizes, readTableQuery, tables,
    type AdminListKey, type AdminRow, type Options, type TableQuery,
} from '@/lib/admin/tables'
import { removeRecord } from '@/lib/admin/records'
import { StatusBadge } from './status-badge'
import { PageHeading } from './page-heading'
import { RecordEditor } from './record-editor'
import { FileManagerDialog } from './file-manager'
import { Badge, Button, Confirm, DropdownMenu, Field, Input, MenuContent, MenuItem, Select } from './ui'

const features = tableFeatures({ columnFilteringFeature, rowPaginationFeature, rowSortingFeature })

function recordHref(list: AdminListKey, id: number) {
    if (list === 'orders') return '/admin/orders/' + id
    if (list === 'providers' || list === 'consumers') return '/admin/contractors/' + id
}

function renderCell(list: AdminListKey, id: keyof AdminRow, row: AdminRow) {
    const value = row[id]
    const href = recordHref(list, row.id)
    if (href && (id === 'id' || id === 'name')) return <Link className="admin-record-link" href={href}>{value}</Link>
    if (id === 'status') return <StatusBadge list={list === 'orders' || list === 'providers' ? list : 'consumers'} status={row.status ?? 0} />
    if ((id === 'total' || id === 'price') && (typeof value === 'number' || typeof value === 'string')) return money(value)
    if (typeof value === 'boolean') return value
        ? <Badge tone={id === 'admin' ? 'blue' : undefined}>{id === 'admin' ? 'Администратор' : 'Да'}</Badge>
        : <span className="admin-muted">{id === 'admin' ? 'Пользователь' : 'Нет'}</span>
    return value ?? <span className="admin-muted">—</span>
}

type DialogState =
    | { kind: 'edit'; id: number | null }
    | { kind: 'files'; id: number }
    | { kind: 'remove'; row: AdminRow }

function RowMenu({ list, row, onOpen }: { list: AdminListKey; row: AdminRow; onOpen: (value: DialogState) => void }) {
    const href = recordHref(list, row.id)
    return <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
            <Button variant="ghost" size="icon" aria-label={'Действия: ' + (row.name ?? row.email ?? '№' + row.id)}><IconDots /></Button>
        </DropdownMenu.Trigger>
        <MenuContent>
            {href
                ? <MenuItem asChild><Link href={href}><IconExternalLink />Открыть карточку</Link></MenuItem>
                : <MenuItem onSelect={() => onOpen({ kind: 'edit', id: row.id })}><IconEdit />Редактировать</MenuItem>}
            {(list === 'products' || list === 'services') &&
                <MenuItem onSelect={() => onOpen({ kind: 'files', id: row.id })}>
                    <IconPaperclip />{list === 'products' ? 'Изображения' : 'Вложения'}
                </MenuItem>}
            {row.contractorIds?.map(id =>
                <MenuItem asChild key={id}><Link href={'/admin/contractors/' + id}><IconExternalLink />Анкета №{id}</Link></MenuItem>)}
            {list !== 'orders' && <MenuItem danger onSelect={() => onOpen({ kind: 'remove', row })}><IconTrash />Удалить</MenuItem>}
        </MenuContent>
    </DropdownMenu.Root>
}

export function DataTable({ list, rows, count, query, options }: {
    list: AdminListKey; rows: AdminRow[]; count: number; query: TableQuery; options: Options
}) {
    const router = useRouter()
    const [pending, startTransition] = useTransition()
    const [showFilters, setShowFilters] = useState(false)
    const [dialog, setDialog] = useState<DialogState | null>(null)
    const [deleteError, setDeleteError] = useState<string>()
    const [deleting, setDeleting] = useState(false)
    const config = tables[list]

    function navigate(next: TableQuery) {
        startTransition(() => router.push(adminListHref(list, next), { scroll: false }))
    }

    const columns = useMemo<ColumnDef<typeof features, AdminRow>[]>(() => {
        const fields: ColumnDef<typeof features, AdminRow>[] = config.columns.map(column => ({
            id: column.id,
            accessorKey: column.id,
            header: column.label,
            cell: ({ row }) => renderCell(list, column.id, row.original),
            enableSorting: Boolean(column.sortable),
        }))
        if (list !== 'subjects') fields.push({
            id: 'actions', header: 'Действия', enableSorting: false,
            cell: ({ row }) => <RowMenu list={list} row={row.original} onOpen={setDialog} />,
        })
        return fields
    }, [config.columns, list])
    const sorting = [{ id: query.sort, desc: query.direction === 'desc' }]
    const pagination = { pageIndex: query.page - 1, pageSize: query.pageSize }
    const table = useTable({
        features, data: rows, columns, rowCount: count,
        manualPagination: true, manualSorting: true, manualFiltering: true,
        enableMultiSort: false, enableSortingRemoval: false, sortDescFirst: false,
        getRowId: row => String(row.id), state: { pagination, sorting },
        onPaginationChange: update => {
            const next = typeof update === 'function' ? update(pagination) : update
            const size = pageSizes.find(size => size === next.pageSize) ?? 25
            navigate({ ...query, page: size === query.pageSize ? next.pageIndex + 1 : 1, pageSize: size })
        },
        onSortingChange: update => {
            const [next] = typeof update === 'function' ? update(sorting) : update
            const column = config.columns.find(column => column.sortable && column.id === next?.id)
            if (column) navigate({ ...query, page: 1, sort: column.id, direction: next.desc ? 'desc' : 'asc' })
        },
    })

    async function remove(row: AdminRow) {
        setDeleteError(undefined)
        setDeleting(true)
        try {
            const result = await removeRecord(list, row.id)
            if (!result.success) {
                setDeleteError(result.error ?? 'Не удалось удалить запись.')
                return
            }
            setDialog(null)
            router.refresh()
        } catch {
            setDeleteError('Не удалось удалить запись.')
        } finally {
            setDeleting(false)
        }
    }

    function close() {
        setDialog(null)
        setDeleteError(undefined)
    }

    const activeFilters = Object.keys(query.filters).length
    return <>
        <PageHeading title={config.title} action={config.create &&
            <Button onClick={() => setDialog({ kind: 'edit', id: null })}><IconPlus aria-hidden />{config.create}</Button>} />
        <section className="admin-card" aria-label={config.title} aria-busy={pending}>
            <form key={JSON.stringify([query.q, query.filters])} onSubmit={event => {
                event.preventDefault()
                const raw = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>
                const next = readTableQuery(list, raw)
                navigate({ ...query, page: 1, q: next.q, filters: next.filters })
            }}>
                <div className="admin-toolbar">
                    <div className="admin-search"><IconSearch aria-hidden /><Input name="q" defaultValue={query.q} placeholder={config.search}
                        aria-label="Поиск" maxLength={200} /></div>
                    {!!config.filters.length && <Button variant="outline" aria-expanded={showFilters} aria-controls="admin-filters"
                        onClick={() => setShowFilters(!showFilters)}><IconFilter aria-hidden />Фильтры{activeFilters ? ' (' + activeFilters + ')' : ''}</Button>}
                    <Button type="submit" variant="outline" disabled={pending}>Применить</Button>
                    {(activeFilters > 0 || query.q) && <Button variant="ghost" disabled={pending}
                        onClick={() => navigate({ ...query, page: 1, q: '', filters: {} })}>Сбросить</Button>}
                </div>
                {!!config.filters.length && <div className="admin-filter-panel" id="admin-filters" hidden={!showFilters}>
                    {config.filters.map(filter => <Field label={filter.label} key={filter.id}>
                        {filter.type ? <Input name={filter.id} type={filter.type} defaultValue={query.filters[filter.id] ?? ''}
                            min={filter.type === 'number' ? 0 : undefined} step={filter.type === 'number' ? 'any' : undefined} />
                        : <Select name={filter.id} defaultValue={query.filters[filter.id] ?? ''}>
                            <option value="">Все значения</option>
                            {(filter.options ?? options[filter.id] ?? []).map(option =>
                                <option value={option.value} key={option.value}>{option.label}</option>)}
                        </Select>}
                    </Field>)}
                </div>}
            </form>
            {!!activeFilters && !showFilters && <div className="admin-active-filters">
                {config.filters.filter(filter => query.filters[filter.id]).map(filter => {
                    const value = query.filters[filter.id]
                    const label = (filter.options ?? options[filter.id])?.find(option => option.value === value)?.label ?? value
                    return <Badge key={filter.id}>{filter.label} · {label}</Badge>
                })}
            </div>}
            <div data-slot="table-container" className="admin-table-scroll" tabIndex={0} role="region" aria-label={'Таблица: ' + config.title}>
                <table data-slot="table" className="admin-table" aria-label={config.title}>
                    <thead data-slot="table-header">{table.getHeaderGroups().map(group => <tr key={group.id}>
                        {group.headers.map(header => {
                            const spec = config.columns.find(column => column.id === header.column.id)
                            const sorted = header.column.getIsSorted()
                            return <th key={header.id} scope="col" colSpan={header.colSpan} data-align={spec?.numeric ? 'right' : undefined}
                                data-action={header.column.id === 'actions' || undefined}
                                aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined}>
                                {header.column.getCanSort() ? <button className="admin-sort" type="button" disabled={pending}
                                    onClick={header.column.getToggleSortingHandler()}>
                                    <FlexRender header={header} />
                                    {sorted === 'asc' ? <IconArrowUp aria-hidden /> : sorted === 'desc' ? <IconArrowDown aria-hidden /> : <IconArrowsSort aria-hidden />}
                                </button> : <FlexRender header={header} />}
                            </th>
                        })}
                    </tr>)}</thead>
                    <tbody data-slot="table-body">
                        {table.getRowModel().rows.length ? table.getRowModel().rows.map(row =>
                            <tr key={row.id}>{row.getAllCells().map(cell => <td key={cell.id}
                                data-column={cell.column.id}
                                data-action={cell.column.id === 'actions' || undefined}
                                data-align={config.columns.some(column => column.id === cell.column.id && column.numeric) ? 'right' : undefined}>
                                <FlexRender cell={cell} />
                            </td>)}</tr>)
                            : <tr><td className="admin-empty" colSpan={columns.length}>
                                {query.q || activeFilters ? 'По этим условиям ничего не найдено.' : 'Записей пока нет.'}
                            </td></tr>}
                    </tbody>
                </table>
            </div>
            <footer className="admin-pagination">
                <span className="admin-muted" role="status">
                    {pending ? 'Загрузка…' : count ? String((query.page - 1) * query.pageSize + 1) + '–' + ((query.page - 1) * query.pageSize + rows.length) + ' из ' + count : '0 записей'}
                </span>
                <div className="admin-pagination-controls">
                    <label htmlFor="admin-page-size">Строк на странице</label>
                    <Select id="admin-page-size" value={query.pageSize} disabled={pending} onChange={event => table.setPageSize(Number(event.target.value))}>
                        {pageSizes.map(size => <option value={size} key={size}>{size}</option>)}
                    </Select>
                    <Button variant="outline" size="icon" aria-label="Предыдущая страница" disabled={pending || !table.getCanPreviousPage()}
                        onClick={() => table.previousPage()}><IconChevronLeft /></Button>
                    <span aria-label="Текущая страница">{query.page} / {Math.max(1, table.getPageCount())}</span>
                    <Button variant="outline" size="icon" aria-label="Следующая страница" disabled={pending || !table.getCanNextPage()}
                        onClick={() => table.nextPage()}><IconChevronRight /></Button>
                </div>
            </footer>
        </section>
        {dialog?.kind === 'edit' && <RecordEditor list={list} id={dialog.id} onClose={close} />}
        {dialog?.kind === 'files' && (list === 'products' || list === 'services') && <FileManagerDialog scope={list} id={dialog.id} onClose={close} />}
        {dialog?.kind === 'remove' && <Confirm open onOpenChange={open => { if (!open && !deleting) close() }}
            title="Удалить запись?" description={dialog.row.name ?? dialog.row.email ?? '№' + dialog.row.id}
            pending={deleting} error={deleteError} onConfirm={() => void remove(dialog.row)} />}
    </>
}
