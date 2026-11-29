import type { ProductSummary } from '@/lib/domain'

import { getProductImages } from '@/components/product/queries'
import ProductCardView from './view'

export default async function ProductCard({ product }: { product: ProductSummary }) {
    const [image] = await getProductImages(product.id)

    return <ProductCardView product={product} image={image?.file ?? null} />
}
