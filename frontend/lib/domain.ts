export type EntityId = number | string

export interface Brand {
    id: number
    name: string
}

export interface Category extends Brand {
    parent: number | null
}

export interface PriceFactor extends Brand {
    factor: string
}

export interface ProductSummary extends Brand {
    code: string
    description: string | null
    price: number
}

export interface ProductListItem extends ProductSummary {
    brand_id: number
    category_id: number
    stock: number | null
    add_watermark: boolean
}

export interface Product extends ProductSummary {
    brand: number
    category: number
    stock: number | null
    add_watermark: boolean
    images?: ProductImage[]
}

export interface ProductImage {
    id: number
    file: string
    width: number
    height: number
    src: string
}

export interface ServiceSummary extends Brand {
    short_name: string
    description: string | null
}

export interface ServiceListItem extends ServiceSummary {
    category_id: number
    files?: Attachment[]
}

export interface Service extends ServiceSummary {
    category: number
}

export interface Attachment {
    id: number
    name: string
    file: string
    size: number
    src: string
}

export interface Subject {
    code: number
    name: string
}

export interface MarketplaceUser {
    id: number
    name: string
    phone: string | null
    email: string
    position: string | null
    provider: boolean
    consumer: boolean
    admin: boolean
}

export interface LoginUser extends MarketplaceUser {
    access_token: string
    refresh_token: string
    role: 'admin' | 'user'
}

export interface Contractor extends Brand {
    kind: number
    status: number
    price_factor: string | number | null
    end_consumer: boolean
    inn: string
    legal_address: string
    contact_phone: string
    cover_letter: string | null
    experience: string | null
    company_info: Attachment | null
    pricelist: Attachment | null
    services: { id: number; approved: boolean }[]
    geography: { code: number; approved: boolean }[]
    users?: [number[]]
    comment?: string | null
}

export interface CartItem {
    id: number
    product: Product
    quantity: number
}

export interface OrderItem extends CartItem {
    price: number
    cost: number
}

export interface Order {
    id: number
    status: number
    created: string
    comment: string | null
    total: number
    items: OrderItem[]
}

export interface QueryFilter {
    field: string
    value: EntityId | EntityId[]
}

export interface ActionResult<T = undefined> {
    success?: boolean | null
    data?: T
    errors?: Record<string, string[] | undefined>
    error?: unknown
}
