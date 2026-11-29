import { buildCategoryTree } from '@/lib/category-tree'
import SideNavbarTwo from '@/components/theme/page-sidenav/side-navbar-2'

import { getCategories } from './category/queries'

export default async function ProductSidebarMenu() {
    const categories = await getCategories()

    const { tree } = buildCategoryTree(categories, category => `/category/${category.id}`)

    return <SideNavbarTwo navigation={tree} />
}
