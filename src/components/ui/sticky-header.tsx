'use client'

import { useCallback, useState } from 'react'
import Divider from '@mui/material/Divider'

import Sticky from '@/components/theme/sticky'
import Header from '@/components/theme/header/header'
import { SearchInputWithCategory } from '@/components/ui/search-box'

export default function StickyHeader(props: { scrollDistance?: number; divider?: boolean }) {
    const { scrollDistance, divider } = props

    const [isFixed, setIsFixed] = useState(false)
    const toggleIsFixed = useCallback((fixed: boolean) => setIsFixed(fixed), [])

    const HEADER_SLOT = (
        <SearchInputWithCategory />
    )

    return (
        <Sticky fixedOn={0} onSticky={toggleIsFixed} scrollDistance={scrollDistance}>
            <Header isFixed={isFixed} midSlot={HEADER_SLOT} />
            {divider && <Divider />}
        </Sticky>
    )
}
