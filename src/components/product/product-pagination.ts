import type { ProductSummary } from '@/lib/domain'

export type ProductCardItem = Pick<ProductSummary, 'id' | 'name' | 'price'>

export type ProductPage = {
    products: (ProductCardItem & { image: string | null })[]
    totalPages: number
}

export function parseProductPage(value: string | string[] | undefined) {
    if (value === undefined) return 1
    if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) return null

    const page = Number(value)
    return Number.isSafeInteger(page) ? page : null
}

export function productPageHref(path: string, page: number) {
    return page === 1 ? path : `${path}?page=${page}`
}
