import { CategoryTree } from '@/components/admin/category-tree'
import { getCategories } from '@/components/service/category/queries'
import { requireAdminPage } from '@/lib/admin/lists'

export default async function Categories() {
    await requireAdminPage()
    const categories = await getCategories()
    return <CategoryTree mode="services" categories={categories.map(category => ({ ...category }))} />
}
