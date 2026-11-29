import { notFound } from 'next/navigation'
import Link from 'next/link'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'

import { FlexBetween } from '@/components/theme/flex-box'
import { Paragraph } from '@/components/theme/Typography'

import { getCategory } from '@/components/product/category/queries'
import InfiniteProductList from '@/components/product/infinite-product-list'
import { parseProductPage, productPageHref } from '@/components/product/product-pagination'
import { entityId } from '@/lib/server/input'
import { getProductPage } from '@/lib/server/product-pages'

type CategoryPageProps = PageProps<'/category/[id]'>

export async function generateMetadata({ params, searchParams }: CategoryPageProps) {
    const [route, query] = await Promise.all([params, searchParams])
    const id = entityId.safeParse(route.id)
    const page = parseProductPage(query.page)
    if (!id.success || page === null) return {}

    return { alternates: { canonical: productPageHref(`/category/${id.data}`, page) } }
}

export default async function Products({ params, searchParams }: CategoryPageProps) {
    const [route, query] = await Promise.all([params, searchParams])
    const id = entityId.safeParse(route.id)
    const page = parseProductPage(query.page)
    if (!id.success || page === null) notFound()

    const [category, products] = await Promise.all([getCategory(id.data), getProductPage(page, id.data)])
    if (!category || !products) notFound()

    const path = `/category/${category.id}`

    return (
        <div className="mb-4">
            <FlexBetween sx={{ mb: 3 }}>
                <Paragraph sx={{ fontSize: 18, fontWeight: 600 }}>
                    {category.name}
                </Paragraph>
                <Link href="/" passHref>
                    <Button variant="outlined" size="small" color="secondary" sx={{ textTransform: "none" }}>
                        Все товары
                    </Button>
                </Link>
            </FlexBetween>

            <InfiniteProductList key={productPageHref(path, page)} path={path} category={category.id} page={page} initial={products} />
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    mt: 3
                }}>
                <Link href={`/export/products?category=${category.id}`} passHref>
                    <Button variant="outlined" size="small" color="secondary" sx={{ textTransform: "none" }}>
                        Скачать в виде таблицы
                    </Button>
                </Link>
            </Box>
        </div>
    )
}
