import type { EntityId } from '@/lib/domain'

import { getSubject } from './queries'

export default async function Subject(props: { code: EntityId }) {
    const {code} = props

    const subject = await getSubject(code)

    console.log(subject)
    return subject.name
}
