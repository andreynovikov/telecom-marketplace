import { useState } from 'react'

type SortOrder = 'asc' | 'desc'

export function descendingComparator<T>(a: T, b: T, orderBy: keyof T) {
    if (b[orderBy] < a[orderBy]) return -1
    if (b[orderBy] > a[orderBy]) return 1
    return 0
}

export function getComparator<T>(order: SortOrder, orderBy: keyof T) {
    return (a: T, b: T) => (order === 'desc' ? 1 : -1) * descendingComparator(a, b, orderBy)
}

export function stableSort<T>(array: T[], comparator: (left: T, right: T) => number) {
    return [...array].sort(comparator)
}

interface TableOptions<T> {
    listData?: T[]
    defaultSort?: keyof T
    defaultOrder?: SortOrder
}

export default function useMuiTable<T extends { name: unknown }>({
    listData = [],
    defaultSort = 'name',
    defaultOrder = 'asc',
}: TableOptions<T>) {
    const rowsPerPage = 20
    const [page, setPage] = useState(0)
    const [orderBy, setOrderBy] = useState<keyof T>(defaultSort)
    const [selected, setSelected] = useState<T[keyof T][]>([])
    const [order, setOrder] = useState<SortOrder>(defaultOrder)

    const handleRequestSort = (property: keyof T) => {
        setOrder(orderBy === property && order === 'asc' ? 'desc' : 'asc')
        setOrderBy(property)
    }
    const handleSelectAllClick = (checked: boolean, defaultSelect: keyof T) => {
        setSelected(checked ? listData.map(item => item[defaultSelect]) : [])
    }
    const handleRowClick = (name: T[keyof T]) => {
        const index = selected.indexOf(name)
        setSelected(index === -1 ? [...selected, name] : selected.filter((_, position) => position !== index))
    }
    const handleChangePage = (_event: unknown, newPage: number) => setPage(newPage - 1)

    const filteredList = stableSort(listData, getComparator(order, orderBy))
        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)

    return {
        page,
        order,
        orderBy,
        selected,
        rowsPerPage,
        filteredList,
        handleRowClick,
        handleChangePage,
        handleRequestSort,
        handleSelectAllClick,
    }
}
