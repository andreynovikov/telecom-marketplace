import Card from '@mui/material/Card'

import PageWrapper from '@/components/theme/pages-sections/vendor-dashboard/page-wrapper'
import Scrollbar from '@/components/theme/scrollbar'

import AddAction from '@/components/service/category/admin/add-button'
import CategoryTree from '@/components/service/category/admin/tree'

import { getCategories } from '@/components/service/category/queries'

import { getViewer } from '@/lib/server/viewer'

export default async function ServiceCategories() {
    if (!(await getViewer())?.admin) return <div>Not authenticated</div>

    const categories = await getCategories()

    return (
        <PageWrapper title="Категории услуг">
            <AddAction />
            <Card>
                <Scrollbar>
                    <CategoryTree categories={categories} />
                </Scrollbar>
            </Card>
        </PageWrapper>
    )
}
