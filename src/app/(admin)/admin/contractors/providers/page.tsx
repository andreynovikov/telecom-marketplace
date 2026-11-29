import { ListPage, type ListPageProps } from '@/components/admin/list-page'

export default function Page({ searchParams }: ListPageProps) {
    return <ListPage list="providers" searchParams={searchParams} />
}
