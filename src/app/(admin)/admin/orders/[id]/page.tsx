import Link from 'next/link'
import { notFound } from 'next/navigation'
import { IconArrowLeft } from '@tabler/icons-react'
import { getOrder } from '@/components/order/queries'
import { MutationForm } from '@/components/admin/mutation-form'
import { PageHeading } from '@/components/admin/page-heading'
import { StatusBadge } from '@/components/admin/status-badge'
import { Button, Field, Select, Textarea } from '@/components/admin/ui'
import { requireAdminPage } from '@/lib/admin/lists'
import { saveOrderDetails } from '@/lib/admin/records'
import { money, orderStatuses } from '@/lib/admin/tables'
import { entityId, RequestError } from '@/lib/server/input'

async function readOrder(id: number) {
    try {
        return await getOrder(id)
    } catch (error) {
        if (error instanceof RequestError && error.status === 404) notFound()
        throw error
    }
}

const formatOrderDate = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })

export default async function Order({ params }: { params: Promise<{ id: string }> }) {
    await requireAdminPage()
    const id = entityId.safeParse((await params).id)
    if (!id.success) notFound()
    const order = await readOrder(id.data)
    return <>
        <PageHeading title={'Заказ №' + order.id} description={formatOrderDate.format(new Date(order.created + 'Z'))}
            action={<Button asChild variant="outline"><Link href="/admin/orders"><IconArrowLeft aria-hidden />К заказам</Link></Button>} />
        <div className="admin-details">
            <section className="admin-card admin-section">
                <h2>Состав заказа</h2>
                <ul className="admin-item-list">
                    {order.items.map(item => <li key={item.id}>
                        <div>
                            <Link className="admin-record-link" href={'/product/' + item.product.id}>{item.product.name}</Link>
                            <div className="admin-muted">{item.product.code} · {money(item.price)}</div>
                        </div>
                        <div className="adm:text-right">{money(item.cost * item.quantity)}<div className="admin-muted">{item.quantity} шт.</div></div>
                    </li>)}
                </ul>
            </section>
            <aside className="admin-stack adm:content-start">
                <section className="admin-card admin-section">
                    <h2>Итого</h2>
                    <p className="admin-order-total">{money(order.total)}</p>
                </section>
                <section className="admin-card admin-section">
                    <h2>Данные заказа</h2>
                    <div className="adm:mb-3"><StatusBadge list="orders" status={order.status} /></div>
                    <MutationForm action={saveOrderDetails.bind(null, order.id)}>
                        <div className="admin-stack">
                            <Field label="Статус">
                                <Select name="status" defaultValue={order.status}>
                                    {Object.entries(orderStatuses).map(([status, label]) => <option key={status} value={status}>{label}</option>)}
                                </Select>
                            </Field>
                            <Field label="Комментарий покупателя">
                                <Textarea name="comment" rows={4} defaultValue={order.comment ?? ''} />
                            </Field>
                        </div>
                    </MutationForm>
                </section>
            </aside>
        </div>
    </>
}
