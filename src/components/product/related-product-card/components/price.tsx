'use client'

import type { ProductSummary } from '@/lib/domain'

import useProduct from '@/components/product/use-product'

import { currency } from '@/lib'

export default function Price({ product }: { product: ProductSummary }) {
    const {
        priceFactor,
    } = useProduct(product.id)

    return currency(product.price * priceFactor)
}
