import type { EntityId } from '@/lib/domain'

import { getPriceFactor } from './queries'

export default async function PriceFactor(props: { id: EntityId }) {
    const {id} = props
    const factor = await getPriceFactor(id)
    return factor.name
}
