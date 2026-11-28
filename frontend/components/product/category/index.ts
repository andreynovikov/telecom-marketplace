import type { EntityId } from '@/lib/domain'

import { getCategory } from './queries'

export default async function Category(props: { id: EntityId }) {
    const {id} = props
    const category = await getCategory(id)
    return category.name
}
