import Link from 'next/link'
import { IconCamera } from '@tabler/icons-react'

import LazyImage from '@/components/theme/LazyImage'
import { FlexRowCenter } from '@/components/theme/flex-box'
import { H6 } from '@/components/theme/Typography'

import type { ProductCardItem } from '../product-pagination'
import ProductCardShopping from './shopping'
import { Content } from './styles'

export default function ProductCardView({ product, image }: { product: ProductCardItem; image: string | null }) {
    const { id, name } = product

    return (
        <>
            <Link href={`/product/${id}`} aria-label={name}>
                <FlexRowCenter sx={{ bgcolor: 'grey.50', borderRadius: 3, mb: 2, aspectRatio: 1, position: 'relative' }}>
                    {image !== null ? (
                        <LazyImage
                            alt={name}
                            fill
                            src={`/media/products/${id}/${image}`}
                            sx={{ p: 2, objectFit: 'contain' }}
                        />
                    ) : (
                        <IconCamera color="grey" size={150} strokeWidth={1.5} aria-hidden />
                    )}
                </FlexRowCenter>
            </Link>

            <Content>
                <H6 sx={{ fontSize: 17, fontWeight: 700 }}>{name}</H6>
                <ProductCardShopping product={product} />
            </Content>
        </>
    )
}
