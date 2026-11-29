import { CategoryTree } from '@/components/admin/category-tree'
import { getCategories } from '@/components/product/category/queries'
import { requireAdminPage } from '@/lib/admin/lists'

export default async function Categories() {
    await requireAdminPage()
    const categories = await getCategories()
    return <CategoryTree mode="products" categories={categories.map(category => ({ ...category }))} />
}
