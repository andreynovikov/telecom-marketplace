import { notFound } from 'next/navigation'
import Container from '@mui/material/Container'

import ProductDescription from '@/components/product/description'
import ProductIntro from '@/components/product/intro'

import { getProduct } from '@/components/product/queries'
import RelatedProducts from '@/components/product/related'

export const dynamic = 'force-dynamic'

export default async function Product(props: { params: Promise<{ id: string }> }) {
    const params = await props.params
    const product = await getProduct(params.id)
    if (!product) notFound()

    return <Container sx={{ my: 2 }}>
        <ProductIntro product={product} />
        <ProductDescription product={product} />
        <RelatedProducts product={product} />
    </Container>
}
