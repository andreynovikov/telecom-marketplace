import { redirect } from 'next/navigation'

import Card from '@mui/material/Card'

import PageWrapper from '@/components/theme/pages-sections/vendor-dashboard/page-wrapper'
import Scrollbar from '@/components/theme/scrollbar'

import AddAction from '@/components/product/category/admin/add-button'
import CategoryTree from '@/components/product/category/admin/tree'

import { getCategories } from '@/components/product/category/queries'

import { getViewer } from '@/lib/server/viewer'

export default async function ProductCategories() {
    if (!(await getViewer())?.admin) redirect('/login')

    const categories = await getCategories()

    return (
        <PageWrapper title="Категории товаров">
            <AddAction />
            <Card>
                <Scrollbar>
                    <CategoryTree categories={categories} />
                </Scrollbar>
            </Card>
        </PageWrapper>
    )
}
