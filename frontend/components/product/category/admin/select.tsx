import { buildCategoryTree } from '@/lib/category-tree'
import type { Category, EntityId } from '@/lib/domain'

import { useState, useEffect, useMemo } from 'react'

import { RichTreeView } from '@mui/x-tree-view/RichTreeView'

import { IconChevronRight, IconChevronDown, IconPoint } from '@tabler/icons-react'

import { getCategories } from '../queries'

export default function CategorySelect(props: { defaultValue?: EntityId | null; name: string }) {
    const { defaultValue, name } = props
    const [selectedItem, setSelectedItem] = useState<string>()
    const [expandedItems, setExpandedItems] = useState<string[]>([])

    const handleItemSelectionToggle = (event: unknown, itemId: string, isSelected: boolean) => {
        if (isSelected)
            setSelectedItem(itemId)
    }

    const [categories, setCategories] = useState<Category[]>([])
    const { tree: categoryTree, refs: categoryRefs } = useMemo(() => buildCategoryTree(categories), [categories])

    useEffect(() => {
        getCategories().then(setCategories)
    }, [])

    useEffect(() => {
        if (defaultValue == null)
            return
        const expand: string[] = []
        let parent = categoryRefs.get(Number(defaultValue))
        while (parent !== undefined) {
            expand.push(parent.id)
            parent = parent.parent === null ? undefined : categoryRefs.get(parent.parent)
        }
        setExpandedItems((expandedItems) => [...expandedItems, ...expand])
    }, [defaultValue, categoryRefs])

    const handleExpandedItemsChange = (event: unknown, itemIds: string[]) => {
        setExpandedItems(itemIds)
    }

    return (
        <>
            <input type="hidden" name={name} value={selectedItem ?? defaultValue ?? ""} />
            <RichTreeView
                items={categoryTree}
                getItemLabel={(item) => item.name}
                onItemSelectionToggle={handleItemSelectionToggle}
                defaultSelectedItems={defaultValue == null ? null : String(defaultValue)}
                expandedItems={expandedItems}
                onExpandedItemsChange={handleExpandedItemsChange}
                expansionTrigger="iconContainer"
                slots={{
                    expandIcon: IconChevronRight,
                    collapseIcon: IconChevronDown,
                    endIcon: IconPoint
                }} />
        </>
    )
}
