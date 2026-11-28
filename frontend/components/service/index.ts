import type { EntityId } from '@/lib/domain'

import { getService } from './queries'

export default async function Service(props: { id: EntityId }) {
    const {id} = props
    const service = await getService(id)
    return service.name
}
