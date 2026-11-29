import { z } from 'zod'

export const listKeys = ['orders', 'providers', 'consumers', 'priceFactors', 'products', 'services', 'brands', 'subjects', 'users'] as const
export type AdminListKey = typeof listKeys[number]
export type SearchParams = Record<string, string | string[] | undefined>

export interface AdminRow {
    id: number
    code?: number | string
    name?: string
    inn?: string
    status?: number
    created?: string
    total?: number | string
    priceCategory?: string | null
    endConsumer?: boolean
    factor?: number | string
    brandName?: string | null
    categoryName?: string | null
    price?: number
    stock?: number | null
    images?: boolean
    attachments?: boolean
    description?: boolean
    email?: string
    phone?: string | null
    admin?: boolean
    contractorIds?: number[]
}

type Column = { id: keyof AdminRow; label: string; sortable?: boolean; numeric?: boolean }
type Option = { value: string; label: string }
export type Options = Record<string, Option[]>
type Filter = { id: string; label: string; type?: 'number' | 'date'; options?: Option[] }
type Table = {
    title: string; search: string; columns: Column[]; filters: Filter[]; defaultSort: keyof AdminRow
    defaultDirection?: 'desc'; create?: string
}

export const orderStatuses: Record<number, string> = {
    0: 'Новый', 1: 'В обработке', 8192: 'Отменён', 16384: 'Выполнен',
}
export const providerStatuses: Record<number, string> = {
    0: 'Новая', 1: 'Обновлённая', 2: 'На рассмотрении', 16: 'Подтверждённая', 64: 'Отклонённая',
}
export const consumerStatuses: Record<number, string> = {
    0: 'Новый', 1: 'Обновлён', 2: 'На рассмотрении', 16: 'Подтверждён', 64: 'Отклонён',
}

const statusOptions = (statuses: Record<number, string>): Option[] =>
    Object.entries(statuses).map(([value, label]) => ({ value, label }))
const yesNo = [{ value: 'yes', label: 'Да' }, { value: 'no', label: 'Нет' }]
const name = { id: 'name', label: 'Название', sortable: true } as const
const status = { id: 'status', label: 'Статус', sortable: true } as const
const inn = { id: 'inn', label: 'ИНН', sortable: true } as const
const category = { id: 'categoryName', label: 'Категория', sortable: true } as const

export const tables: Record<AdminListKey, Table> = {
    orders: {
        title: 'Заказы', search: 'Номер заказа', defaultSort: 'created', defaultDirection: 'desc',
        columns: [{ id: 'id', label: '№', sortable: true }, { id: 'created', label: 'Дата создания', sortable: true },
            { id: 'total', label: 'Сумма', sortable: true, numeric: true }, status],
        filters: [{ id: 'status', label: 'Статус', options: statusOptions(orderStatuses) },
            { id: 'from', label: 'Дата с', type: 'date' }, { id: 'to', label: 'Дата по', type: 'date' }],
    },
    providers: {
        title: 'Поставщики', search: 'Название или ИНН', defaultSort: 'name', create: 'Добавить поставщика',
        columns: [name, inn, { ...status, label: 'Статус анкеты' }],
        filters: [{ id: 'status', label: 'Статус анкеты', options: statusOptions(providerStatuses) }],
    },
    consumers: {
        title: 'Заказчики', search: 'Название или ИНН', defaultSort: 'name', create: 'Добавить заказчика',
        columns: [name, inn, { id: 'endConsumer', label: 'Конечный потребитель' },
            { id: 'priceCategory', label: 'Категория цен', sortable: true }, status],
        filters: [{ id: 'status', label: 'Статус', options: statusOptions(consumerStatuses) },
            { id: 'priceCategory', label: 'Категория цен' }, { id: 'endConsumer', label: 'Конечный потребитель', options: yesNo }],
    },
    priceFactors: {
        title: 'Категории цен', search: 'Название категории цен', defaultSort: 'factor', defaultDirection: 'desc', create: 'Добавить категорию цен',
        columns: [name, { id: 'factor', label: 'Коэффициент', sortable: true, numeric: true }],
        filters: [{ id: 'min', label: 'Коэффициент от', type: 'number' }, { id: 'max', label: 'Коэффициент до', type: 'number' }],
    },
    products: {
        title: 'Товары', search: 'Код или название', defaultSort: 'name', create: 'Добавить товар',
        columns: [{ id: 'code', label: 'Код', sortable: true }, name, { id: 'brandName', label: 'Бренд', sortable: true }, category,
            { id: 'price', label: 'Цена', sortable: true, numeric: true }, { id: 'stock', label: 'Склад', sortable: true, numeric: true },
            { id: 'images', label: 'Изображения' }, { id: 'description', label: 'Описание' }],
        filters: [{ id: 'brand', label: 'Бренд' }, { id: 'category', label: 'Категория' },
            { id: 'min', label: 'Цена от', type: 'number' }, { id: 'max', label: 'Цена до', type: 'number' },
            { id: 'stock', label: 'Наличие', options: [
                { value: 'available', label: 'В наличии' }, { value: 'out', label: 'Нет в наличии' }, { value: 'unknown', label: 'Не указано' },
            ] }],
    },
    services: {
        title: 'Услуги', search: 'Полное или краткое название', defaultSort: 'name', create: 'Добавить услугу',
        columns: [name, category, { id: 'attachments', label: 'Вложения' }, { id: 'description', label: 'Описание' }],
        filters: [{ id: 'category', label: 'Категория' }, { id: 'attachments', label: 'Есть вложения', options: yesNo }],
    },
    brands: { title: 'Бренды', search: 'Название бренда', defaultSort: 'name', create: 'Добавить бренд', columns: [name], filters: [] },
    subjects: {
        title: 'Регионы', search: 'Код или название региона', defaultSort: 'code',
        columns: [{ id: 'code', label: 'Код', sortable: true }, name], filters: [],
    },
    users: {
        title: 'Пользователи', search: 'Эл. почта, ФИО или телефон', defaultSort: 'email', create: 'Добавить пользователя',
        columns: [{ id: 'email', label: 'Эл. почта', sortable: true }, { ...name, label: 'ФИО' }, { id: 'phone', label: 'Телефон' },
            { id: 'admin', label: 'Администратор', sortable: true }],
        filters: [{ id: 'admin', label: 'Администратор', options: yesNo }],
    },
}

export const pageSizes = [25, 50, 100] as const

export function readTableQuery(key: AdminListKey, raw: SearchParams) {
    const config = tables[key]
    const get = (name: string) => typeof raw[name] === 'string' ? raw[name].trim() : ''
    const requestedSize = Number(get('pageSize'))
    const pageSize = pageSizes.find(value => value === requestedSize) ?? 25
    const requestedPage = Number(get('page'))
    const page = Number.isSafeInteger(requestedPage) && requestedPage >= 1 ? requestedPage : 1
    const sort = config.columns.find(column => column.sortable && column.id === get('sort'))?.id ?? config.defaultSort
    const requestedDirection = get('dir')
    const direction = requestedDirection === 'desc' || requestedDirection === 'asc' ? requestedDirection : config.defaultDirection ?? 'asc'
    const filters: Record<string, string> = {}
    for (const filter of config.filters) {
        const value = get(filter.id)
        if (!value) continue
        const valid = filter.options ? filter.options.some(option => option.value === value)
            : filter.type === 'date' ? z.iso.date().safeParse(value).success
            : filter.type === 'number' ? /^\d{1,12}(?:\.\d{1,6})?$/.test(value)
            : /^[1-9]\d{0,9}$/.test(value) && Number(value) <= 2147483647
        if (valid) filters[filter.id] = value
    }
    return { page, pageSize, sort, direction, q: get('q').slice(0, 200), filters }
}

export type TableQuery = ReturnType<typeof readTableQuery>

export const adminListPaths: Record<AdminListKey, string> = {
    orders: '/admin/orders',
    providers: '/admin/contractors/providers',
    consumers: '/admin/contractors/consumers',
    priceFactors: '/admin/contractors/pricefactors',
    products: '/admin/products',
    services: '/admin/services',
    brands: '/admin/brands',
    subjects: '/admin/subjects',
    users: '/admin/users',
}

export function adminListHref(list: AdminListKey, query: TableQuery) {
    const params = new URLSearchParams()
    if (query.q) params.set('q', query.q)
    for (const [name, value] of Object.entries(query.filters)) {
        if (value) params.set(name, value)
    }
    if (query.page > 1) params.set('page', String(query.page))
    if (query.pageSize !== 25) params.set('pageSize', String(query.pageSize))
    if (query.sort !== tables[list].defaultSort) params.set('sort', query.sort)
    if (query.direction !== (tables[list].defaultDirection ?? 'asc')) params.set('dir', query.direction)
    const search = params.toString()
    return adminListPaths[list] + (search ? '?' + search : '')
}

const amount = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 })
export const money = (value: number | string) => amount.format(Number(value)) + ' ₽'
