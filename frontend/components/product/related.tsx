import type { Product } from '@/lib/domain'

import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'

import { H3 } from '@/components/theme/Typography'

import ProductCard from './related-product-card'

import { getRelatedProducts } from './queries'

export default async function RelatedProducts({ product }: { product: Product }) {
    const products = await getRelatedProducts(product)

    return (
        <Box sx={{ mb: 7.5 }}>
            <H3 sx={{ mb: 3 }}>Другие товары</H3>
            <Grid container spacing={3}>
                {products.map((product) => (
                    <Grid key={product.id} size={{ lg: 3, md: 4, sm: 6, xs: 12 }}>
                        <ProductCard hoverEffect product={product} />
                    </Grid>
                ))}
            </Grid>
        </Box>
    )
}
