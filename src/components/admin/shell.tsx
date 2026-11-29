'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, type ReactNode } from 'react'
import {
    IconArrowUpRight, IconBuilding, IconChevronDown, IconChevronRight, IconFolder,
    IconListDetails, IconLogout, IconMapPin, IconMenu2, IconPackage, IconReceipt, IconTag, IconUsers,
} from '@tabler/icons-react'
import { logout } from '@/lib/auth-client'
import { AdminSurface, Button, Dialog, DialogContent, DropdownMenu, MenuContent, MenuItem } from './ui'

const sections = [
    { title: 'Операции', items: [
        { href: '/admin/orders', label: 'Заказы', icon: IconReceipt },
    ] },
    { title: 'Контрагенты', items: [
        { href: '/admin/contractors/providers', label: 'Поставщики', icon: IconBuilding },
        { href: '/admin/contractors/consumers', label: 'Заказчики', icon: IconBuilding },
        { href: '/admin/contractors/pricefactors', label: 'Категории цен', icon: IconTag },
    ] },
    { title: 'Каталог', items: [
        { href: '/admin/products', label: 'Товары', icon: IconPackage },
        { href: '/admin/products/categories', label: 'Категории товаров', icon: IconFolder },
        { href: '/admin/brands', label: 'Бренды', icon: IconTag },
        { href: '/admin/services', label: 'Услуги', icon: IconListDetails },
        { href: '/admin/services/categories', label: 'Категории услуг', icon: IconFolder },
    ] },
    { title: 'Доступ и справочники', items: [
        { href: '/admin/users', label: 'Пользователи', icon: IconUsers },
        { href: '/admin/subjects', label: 'Регионы', icon: IconMapPin },
    ] },
]

function Navigation({ path, close }: { path: string; close?: () => void }) {
    return <nav className="admin-nav" aria-label="Разделы управления">
        {sections.map(section => <div key={section.title} className="admin-nav-group">
            <div className="admin-nav-label">{section.title}</div>
            {section.items.map(({ href, label, icon: Icon }) => (
                <Link key={href} className="admin-nav-link" href={href} onClick={close}
                    aria-current={path === href || (href === '/admin/orders' && path.startsWith(href + '/')) ? 'page' : undefined}>
                    <Icon size={17} aria-hidden />{label}
                </Link>
            ))}
        </div>)}
    </nav>
}

function Brand({ close }: { close?: () => void }) {
    return <Link className="admin-brand" href="/admin/orders" onClick={close} aria-label="SI-Telecom, панель управления">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/si-logo-transparent.svg" alt="SI-Telecom" width={138} height={29} />
        <span aria-hidden>SI-Telecom</span>
    </Link>
}

export function AdminShell({ name, email, children }: { name: string; email: string; children: ReactNode }) {
    const path = usePathname()
    const [open, setOpen] = useState(false)
    const exact = sections.flatMap(section => section.items).find(item => item.href === path)
    const order = /^\/admin\/orders\/(\d+)$/.exec(path)
    const contractor = /^\/admin\/contractors\/(\d+)$/.exec(path)
    const active = exact?.label ?? (order ? 'Заказ №' + order[1] : contractor ? 'Контрагент №' + contractor[1] : 'Управление')
    const initials = name.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join('').toUpperCase()

    return <AdminSurface>
        <div className="admin-frame">
            <aside className="admin-sidebar">
                <Brand />
                <Navigation path={path} />
                <div className="admin-sidebar-footer">
                    <Link className="admin-nav-link" href="/"><IconArrowUpRight size={17} aria-hidden />На сайт</Link>
                </div>
            </aside>
            <div className="adm:min-w-0">
                <header className="admin-topbar">
                    <div className="admin-breadcrumbs">
                        <Dialog.Root open={open} onOpenChange={setOpen}>
                            <Dialog.Trigger asChild>
                                <Button variant="ghost" size="icon" className="admin-mobile-trigger" aria-label="Открыть меню"><IconMenu2 /></Button>
                            </Dialog.Trigger>
                            <DialogContent title="Управление" drawer>
                                <Brand close={() => setOpen(false)} />
                                <Navigation path={path} close={() => setOpen(false)} />
                            </DialogContent>
                        </Dialog.Root>
                        <Link className="admin-breadcrumb-root" href="/admin/orders">Управление</Link>
                        <IconChevronRight className="admin-breadcrumb-root" size={14} aria-hidden />
                        <strong>{active}</strong>
                    </div>
                    <DropdownMenu.Root>
                        <DropdownMenu.Trigger asChild>
                            <Button variant="ghost" aria-label="Меню аккаунта">
                                <span className="admin-avatar">{initials}</span>
                                <span className="admin-account-name">{name}</span>
                                <IconChevronDown aria-hidden />
                            </Button>
                        </DropdownMenu.Trigger>
                        <MenuContent>
                            <DropdownMenu.Label className="admin-menu-label">{email}</DropdownMenu.Label>
                            <MenuItem asChild><Link href="/"><IconArrowUpRight />На сайт</Link></MenuItem>
                            <MenuItem onSelect={() => void logout()}><IconLogout />Выйти</MenuItem>
                        </MenuContent>
                    </DropdownMenu.Root>
                </header>
                <main id="admin-content" className="admin-content">{children}</main>
            </div>
        </div>
    </AdminSurface>
}
