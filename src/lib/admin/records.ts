'use server'

import { z } from 'zod'
import { createBrand, deleteBrand, getBrand, getBrands, updateBrand } from '@/components/brand/queries'
import { createContractor, deleteContractor, updateContractor } from '@/components/contractor/queries'
import { updateOrder } from '@/components/order/queries'
import { createPriceFactor, deletePriceFactor, getPriceFactor, updatePriceFactor } from '@/components/price-factor/queries'
import { createProduct, deleteProduct, getProduct, updateProduct } from '@/components/product/queries'
import { getCategories as getProductCategories } from '@/components/product/category/queries'
import { createService, deleteService, getService, updateService } from '@/components/service/queries'
import { getCategories as getServiceCategories } from '@/components/service/category/queries'
import { createUser, deleteUser, updateUser } from '@/components/user/queries'
import { getAccount } from '@/lib/server/accounts'
import { entityId, errorMessage, RequestError } from '@/lib/server/input'
import { requireAdmin } from '@/lib/server/viewer'
import type { Brand, Category, MarketplaceUser, PriceFactor, Product, Service } from '@/lib/domain'

const editable = z.enum(['brands', 'consumers', 'priceFactors', 'products', 'providers', 'services', 'users'])
const actions = {
    brands: { create: createBrand, update: updateBrand, remove: deleteBrand },
    consumers: { create: createContractor, update: null, remove: deleteContractor },
    priceFactors: { create: createPriceFactor, update: updatePriceFactor, remove: deletePriceFactor },
    products: { create: createProduct, update: updateProduct, remove: deleteProduct },
    providers: { create: createContractor, update: null, remove: deleteContractor },
    services: { create: createService, update: updateService, remove: deleteService },
    users: { create: createUser, update: updateUser, remove: deleteUser },
}

export type AdminAction = { success?: boolean; error?: string; errors?: Record<string, string[] | undefined> }
type Details = Partial<Brand & PriceFactor & Product & Service & MarketplaceUser>

export async function loadEditor(list: string, id: number | null): Promise<{
    details?: Details; categories?: Category[]; brands?: Brand[]; error?: string
}> {
    try {
        await requireAdmin()
        const key = editable.parse(list)
        const recordId = id === null ? null : entityId.parse(id)
        let details: Details | null | undefined
        let categories: Category[] | undefined
        let brands: Brand[] | undefined
        switch (key) {
            case 'brands': if (recordId !== null) details = await getBrand(recordId); break
            case 'priceFactors': if (recordId !== null) details = await getPriceFactor(recordId); break
            case 'users': if (recordId !== null) details = await getAccount(recordId); break
            case 'products':
                [details, categories, brands] = await Promise.all([
                    recordId === null ? null : getProduct(recordId), getProductCategories(), getBrands(),
                ])
                break
            case 'services':
                [details, categories] = await Promise.all([
                    recordId === null ? null : getService(recordId), getServiceCategories(),
                ])
                break
        }
        if (recordId !== null && !details) throw new RequestError('Запись не найдена', 404)
        return {
            details: details ? { ...details } : {},
            categories: categories?.map(category => ({ ...category })),
            brands: brands?.map(brand => ({ ...brand })),
        }
    } catch (error) {
        return { error: errorMessage(error) }
    }
}

export async function saveRecord(list: string, id: number | null, _state: AdminAction, form: FormData): Promise<AdminAction> {
    try {
        const key = editable.parse(list)
        const operation = actions[key]
        if (key === 'consumers' || key === 'providers') form.set('kind', key === 'providers' ? '1' : '2')
        if (id !== null && !operation.update) throw new RequestError('Откройте карточку контрагента')
        const result = id === null
            ? await operation.create({}, form)
            : await operation.update!(entityId.parse(id), {}, form)
        if ('errors' in result && result.errors) return { errors: result.errors }
        if (result.error || ('success' in result && result.success === false))
            return { error: String(result.error ?? 'Не удалось сохранить запись') }
        return { success: true }
    } catch (error) {
        return { error: errorMessage(error) }
    }
}

export async function removeRecord(list: string, id: number): Promise<AdminAction> {
    try {
        const result = await actions[editable.parse(list)].remove(entityId.parse(id))
        return typeof result === 'number' ? { success: true } : { error: String(result.error ?? 'Не удалось удалить запись') }
    } catch (error) {
        return { error: errorMessage(error) }
    }
}

export async function saveContractorDetails(id: number, supplier: boolean, _state: AdminAction, form: FormData): Promise<AdminAction> {
    try {
        await requireAdmin()
        const values: Record<string, unknown> = {
            name: form.get('name'), legal_address: form.get('legal_address'), contact_phone: form.get('contact_phone'),
            comment: form.get('comment'),
        }
        if (supplier) {
            values.catalogue = form.getAll('catalogue')
            values.geography = form.getAll('geography')
        } else {
            values.price_factor = form.get('price_factor')
        }
        const result = await updateContractor(id, values)
        return { success: Boolean(result.success), error: result.error ? String(result.error) : undefined, errors: result.errors }
    } catch (error) {
        return { error: errorMessage(error) }
    }
}

export async function updateContractorStatus(id: number, status: number): Promise<AdminAction> {
    const result = await updateContractor(id, { status })
    return { success: Boolean(result.success), error: result.error ? String(result.error) : undefined }
}

export async function saveOrderDetails(id: number, _state: AdminAction, form: FormData): Promise<AdminAction> {
    try {
        await requireAdmin()
        const result = await updateOrder(id, { status: form.get('status'), comment: form.get('comment') })
        return { success: Boolean(result.success), error: result.error ? String(result.error) : undefined }
    } catch (error) {
        return { error: errorMessage(error) }
    }
}
