import type { Category } from './domain'

export interface MenuItem {
    name: string
    path?: string
    icon?: React.ElementType
    extLink?: boolean
    children?: MenuItem[]
}

interface CategoryNode extends MenuItem {
    id: string
    parent: number | null
    children: MenuItem[]
}

export function buildCategoryTree(categories: Category[], getPath?: (category: Category) => string) {
    const tree: CategoryNode[] = []
    const refs = new Map<number, CategoryNode>()

    for (const category of categories) {
        refs.set(category.id, {
            id: String(category.id),
            name: category.name,
            parent: category.parent,
            path: getPath?.(category),
            children: [],
        })
    }

    for (const node of refs.values()) {
        if (node.parent === null)
            tree.push(node)
        else
            refs.get(node.parent)?.children.push(node)
    }

    return { tree, refs }
}
