import { buildCategoryTree } from '@/lib/category-tree'
import SideNavbarTwo from '@/components/theme/page-sidenav/side-navbar-2'

import { getCategories } from './category/queries'
import { getServices } from './queries'

export default async function ServiceSidebarMenu() {
    const categories = await getCategories()

    const { tree, refs } = buildCategoryTree(categories)

    await Promise.all(categories.map(async ({ id }) => {
        const services = await getServices([{ field: 'category_id', value: id }])
        refs.get(id)?.children.push(...services.map(service => ({
            name: service.short_name,
            path: `/service/${service.id}`,
        })))
    }))

    return <SideNavbarTwo navigation={tree} />
}
