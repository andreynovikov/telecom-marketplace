import { notFound } from 'next/navigation'

import { Paragraph } from '@/components/theme/Typography'
import InfiniteProductList from '@/components/product/infinite-product-list'
import { parseProductPage, productPageHref } from '@/components/product/product-pagination'
import { getProductPage } from '@/lib/server/product-pages'

export async function generateMetadata({ searchParams }: PageProps<'/'>) {
    const page = parseProductPage((await searchParams).page)
    return page === null ? {} : { alternates: { canonical: productPageHref('/', page) } }
}

export default async function Index({ searchParams }: PageProps<'/'>) {
    const page = parseProductPage((await searchParams).page)
    if (page === null) notFound()

    const products = await getProductPage(page)
    if (!products) notFound()

    return (
        <div className="mb-4">
            <Paragraph sx={{ fontSize: 18, fontWeight: 600, mb: 3 }}>
                Все товары
            </Paragraph>

            <InfiniteProductList key={page} path="/" page={page} initial={products} />
        </div>
    )
}
