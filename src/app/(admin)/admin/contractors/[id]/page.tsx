import Link from 'next/link'
import { notFound } from 'next/navigation'
import { IconArrowLeft, IconDownload } from '@tabler/icons-react'
import { getContractor } from '@/components/contractor/queries'
import { getPriceFactors } from '@/components/price-factor/queries'
import { ContractorStatusActions } from '@/components/admin/contractor-status-actions'
import { MutationForm } from '@/components/admin/mutation-form'
import { PageHeading } from '@/components/admin/page-heading'
import { StatusBadge } from '@/components/admin/status-badge'
import { Button, Check, Field, Input, Select, Textarea } from '@/components/admin/ui'
import { requireAdminPage } from '@/lib/admin/lists'
import { saveContractorDetails } from '@/lib/admin/records'
import { entityId, RequestError } from '@/lib/server/input'
import sql from '@/lib/db'

async function readContractor(id: number) {
    try {
        return await getContractor(id)
    } catch (error) {
        if (error instanceof RequestError && error.status === 404) notFound()
        throw error
    }
}

export default async function Contractor({ params }: { params: Promise<{ id: string }> }) {
    await requireAdminPage()
    const id = entityId.safeParse((await params).id)
    if (!id.success) notFound()
    const contractor = await readContractor(id.data)
    const supplier = contractor.kind === 1
    const [services, regions, factors] = await Promise.all([
        supplier && contractor.services.length ? sql<{ id: number; name: string }[]>`
            SELECT id, name FROM service WHERE id = ANY(${contractor.services.map(item => item.id)}::integer[])
        ` : [],
        supplier && contractor.geography.length ? sql<{ code: number; name: string }[]>`
            SELECT code, name FROM subject WHERE code = ANY(${contractor.geography.map(item => item.code)}::integer[])
        ` : [],
        supplier ? [] : getPriceFactors(),
    ])
    const serviceNames = new Map(services.map(service => [service.id, service.name]))
    const regionNames = new Map(regions.map(region => [region.code, region.name]))
    const attachments = [
        { file: contractor.company_info, label: 'Информация о компании' },
        { file: contractor.pricelist, label: 'Прайс-лист' },
    ]

    return <>
        <PageHeading title={contractor.name} description={(supplier ? 'Поставщик' : 'Заказчик') + ' · ИНН ' + contractor.inn}
            action={<Button asChild variant="outline"><Link href={supplier ? '/admin/contractors/providers' : '/admin/contractors/consumers'}>
                <IconArrowLeft aria-hidden />К списку
            </Link></Button>} />
        <div className="admin-details">
            <div className="admin-card admin-section">
                <h2>Анкета</h2>
                <MutationForm action={saveContractorDetails.bind(null, id.data, supplier)}>
                    <div className="admin-stack">
                        <div className="admin-fields">
                            <Field label="Название" wide><Input name="name" required defaultValue={contractor.name} /></Field>
                            <Field label="Юридический адрес"><Input name="legal_address" required defaultValue={contractor.legal_address} /></Field>
                            <Field label="Контактный телефон"><Input name="contact_phone" type="tel" required defaultValue={contractor.contact_phone} /></Field>
                            {!supplier && <Field label="Категория цен">
                                <Select name="price_factor" defaultValue={contractor.price_factor ?? ''}>
                                    <option value="">Без категории</option>
                                    {factors.map(factor => <option key={factor.id} value={factor.id}>{factor.name}</option>)}
                                </Select>
                            </Field>}
                        </div>
                        {supplier && <>
                            <dl className="admin-attributes">
                                <dt>Информация о компании</dt><dd>{contractor.cover_letter || '—'}</dd>
                                <dt>Опыт работы</dt><dd>{contractor.experience || '—'}</dd>
                            </dl>
                            <div className="admin-fields">
                                <fieldset className="admin-checklist">
                                    <legend>Перечень услуг</legend>
                                    {contractor.services.length ? contractor.services.map(item =>
                                        <Check key={item.id} name="catalogue" value={item.id} defaultChecked={item.approved}
                                            label={serviceNames.get(item.id) ?? 'Услуга №' + item.id} />
                                    ) : <p className="admin-muted">Услуги отсутствуют.</p>}
                                </fieldset>
                                <fieldset className="admin-checklist">
                                    <legend>География услуг</legend>
                                    {contractor.geography.length ? contractor.geography.map(item =>
                                        <Check key={item.code} name="geography" value={item.code} defaultChecked={item.approved}
                                            label={regionNames.get(item.code) ?? 'Регион №' + item.code} />
                                    ) : <p className="admin-muted">Регионы отсутствуют.</p>}
                                </fieldset>
                            </div>
                        </>}
                        <Field label="Комментарий" description="Виден только администраторам.">
                            <Textarea name="comment" rows={4} defaultValue={contractor.comment ?? ''} />
                        </Field>
                    </div>
                </MutationForm>
            </div>
            <aside className="admin-stack adm:content-start">
                <section className="admin-card admin-section">
                    <h2>Статус анкеты</h2>
                    <div className="adm:mb-3"><StatusBadge list={supplier ? 'providers' : 'consumers'} status={contractor.status} /></div>
                    <ContractorStatusActions id={id.data} status={contractor.status} />
                </section>
                {supplier && attachments.some(item => item.file) && <section className="admin-card admin-section">
                    <h2>Документы</h2>
                    <div className="admin-stack">
                        {attachments.map(({ file, label }) => file && <div key={label}>
                            <div className="admin-muted">{label}</div>
                            <a className="admin-record-link adm:inline-flex adm:items-center adm:gap-1" href={'/api/files/users/' + file.id}>
                                <IconDownload size={17} aria-hidden />{file.name || file.file}
                            </a>
                        </div>)}
                    </div>
                </section>}
                {!supplier && <section className="admin-card admin-section">
                    <h2>Конечный потребитель</h2>
                    <p>{contractor.end_consumer ? 'Да' : 'Нет'}</p>
                </section>}
            </aside>
        </div>
    </>
}
