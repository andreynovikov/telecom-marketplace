import { redirect } from 'next/navigation'
import { readAdminList } from '@/lib/admin/lists'
import { adminListHref, type AdminListKey, type SearchParams } from '@/lib/admin/tables'
import { DataTable } from './data-table'

export type ListPageProps = { searchParams: Promise<SearchParams> }

export async function ListPage({ list, searchParams }: ListPageProps & { list: AdminListKey }) {
    const params = await searchParams
    const data = await readAdminList(list, params)
    if (typeof params.page === 'string' && Number(params.page) > data.query.page) redirect(adminListHref(list, data.query))
    return <DataTable list={list} {...data} />
}
