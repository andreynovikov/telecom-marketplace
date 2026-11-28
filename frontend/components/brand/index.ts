import type { EntityId } from '@/lib/domain'

import { getBrand } from './queries'

export default async function Brand(props: { id: EntityId }) {
    const {id} = props
    const brand = await getBrand(id)
    return brand.name
}
