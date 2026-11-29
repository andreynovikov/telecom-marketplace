import {
    IconTruckDelivery,
    IconTruckLoading,
    IconPalette,
    IconPackage,
    IconCreativeCommons,
    IconMapPins,
    IconUser,
    IconLogout
} from '@tabler/icons-react'

import { logout } from '@/lib/auth-client'

export interface DashboardMenuItem {
    type?: 'label' | 'extLink' | 'action'
    label?: string
    name?: string
    icon?: React.ElementType
    iconText?: string
    path?: string
    children?: DashboardMenuItem[]
    badge?: { value: React.ReactNode }
    onClick?: () => void
}

export const navigation: DashboardMenuItem[] = [{
    type: "label",
    label: "Панель управления"
}, /* {
        name: "Dashboard",
        icon: duotone.Dashboard,
        path: "/admin/dashboard"
},*/ {
    name: "Заказы",
    icon: IconTruckDelivery,
    path: "/admin/orders"
}, {
    name: "Контрагенты",
    icon: IconTruckLoading,
    children: [{
        name: "Поставщики",
        path: "/admin/contractors/providers"
    }, {
        name: "Заказчики",
        path: "/admin/contractors/consumers"
    }, {
        name: "Категории цен",
        path: "/admin/contractors/pricefactors"
    }]
}, {
    name: "Услуги",
    icon: IconPalette,
    children: [{
        name: "Услуги",
        path: "/admin/services"
    }, {
        name: "Категории",
        path: "/admin/services/categories"
    }]
}, {
    name: "Товары",
    icon: IconPackage,
    children: [{
        name: "Товары",
        path: "/admin/products"
    }, {
        name: "Категории",
        path: "/admin/products/categories"
    }]
}, {
    name: "Бренды",
    icon: IconCreativeCommons,
    path: "/admin/brands"
}, {
    name: "Субъекты",
    icon: IconMapPins,
    path: "/admin/subjects"
}, {
    name: "Пользователи",
    icon: IconUser,
    path: "/admin/users"
}, {
    name: "Выйти",
    icon: IconLogout,
    type: "action",
    onClick: async () => await logout()
}];
