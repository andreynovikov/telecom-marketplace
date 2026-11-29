'use client'

import type { ComponentProps, ReactNode } from 'react'
import { createContext, useContext, useId, useState } from 'react'
import { AlertDialog, Dialog, DropdownMenu, Slot } from 'radix-ui'
import { IconX } from '@tabler/icons-react'
import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'
import { cva } from 'class-variance-authority'

const merge = extendTailwindMerge({ prefix: 'adm' })
const cn = (...classes: ClassValue[]) => merge(clsx(classes))
const buttonVariants = cva('admin-button adm:shrink-0', {
    variants: { size: { default: '', icon: 'adm:aspect-square' } },
    defaultVariants: { size: 'default' },
})

const OverlayContext = createContext<HTMLDivElement | null>(null)
const FieldContext = createContext<{ id: string; 'aria-describedby'?: string } | undefined>(undefined)

export function useAdminOverlay() {
    return useContext(OverlayContext)
}

export function AdminSurface({ children }: { children: ReactNode }) {
    const [container, setContainer] = useState<HTMLDivElement | null>(null)
    return (
        <OverlayContext.Provider value={container}>
            <div className="admin-app">
                {children}
                <div ref={setContainer} />
            </div>
        </OverlayContext.Provider>
    )
}

type ButtonProps = ComponentProps<'button'> & {
    variant?: 'primary' | 'outline' | 'ghost' | 'danger'
    size?: 'default' | 'icon'
    asChild?: boolean
}

export function Button({ variant = 'primary', size = 'default', asChild, type = 'button', className, ...props }: ButtonProps) {
    const Component = asChild ? Slot.Root : 'button'
    return <Component type={asChild ? undefined : type} data-variant={variant} data-size={size}
        className={cn(buttonVariants({ size }), className)} {...props} />
}

export function Input({ className, ...props }: ComponentProps<'input'>) {
    const field = useContext(FieldContext)
    return <input className={cn('admin-input', className)} {...field} {...props} />
}

export function Select({ className, ...props }: ComponentProps<'select'>) {
    const field = useContext(FieldContext)
    return <select className={cn('admin-input', className)} {...field} {...props} />
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
    const field = useContext(FieldContext)
    return <textarea className={cn('admin-input', className)} {...field} {...props} />
}

export function Field({ label, description, children, wide, id }: {
    label: string; description?: string; wide?: boolean; id?: string; children: ReactNode
}) {
    const generatedId = useId()
    const controlId = id ?? generatedId
    const hintId = description ? controlId + '-hint' : undefined
    return <div className={cn('admin-field', wide && 'admin-span')}>
        <label htmlFor={controlId}>{label}</label>
        <FieldContext.Provider value={{ id: controlId, 'aria-describedby': hintId }}>
            {children}
        </FieldContext.Provider>
        {description && <small id={hintId}>{description}</small>}
    </div>
}

export function Check({ label, ...props }: Omit<ComponentProps<'input'>, 'type'> & { label: ReactNode }) {
    return <label className="admin-check"><input type="checkbox" {...props} /><span>{label}</span></label>
}

export function Badge({ tone, children }: { tone?: 'blue' | 'green' | 'yellow' | 'red'; children: ReactNode }) {
    return <span className="admin-badge" data-tone={tone}>{children}</span>
}

export function Message({ error, children }: { error?: boolean; children: ReactNode }) {
    return <div className="admin-alert" role={error ? 'alert' : 'status'}>{children}</div>
}

export function DialogContent({ title, description, wide, drawer, children }: {
    title: string; description?: string; wide?: boolean; drawer?: boolean; children: ReactNode
}) {
    const container = useAdminOverlay()
    return <Dialog.Portal container={container}>
        <Dialog.Overlay className="admin-overlay" />
        <Dialog.Content className={cn('admin-dialog', drawer && 'admin-drawer')} data-wide={wide}
            {...(!description && { 'aria-describedby': undefined })}>
            <div className="admin-dialog-header">
                <Dialog.Title>{title}</Dialog.Title>
                <Dialog.Close asChild>
                    <Button variant="ghost" size="icon" aria-label="Закрыть"><IconX /></Button>
                </Dialog.Close>
            </div>
            {description && <Dialog.Description className="admin-dialog-description">{description}</Dialog.Description>}
            {children}
        </Dialog.Content>
    </Dialog.Portal>
}

export function Confirm({ open, onOpenChange, title, description, pending, error, onConfirm, trigger }: {
    open: boolean; onOpenChange: (open: boolean) => void; title: string; description: string
    pending: boolean; error?: string; onConfirm: () => void; trigger?: ReactNode
}) {
    const container = useAdminOverlay()
    return <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
        {trigger && <AlertDialog.Trigger asChild>{trigger}</AlertDialog.Trigger>}
        <AlertDialog.Portal container={container}>
            <AlertDialog.Overlay className="admin-overlay admin-confirm-overlay" />
            <AlertDialog.Content className="admin-dialog admin-confirm">
                <AlertDialog.Title className="admin-dialog-header">{title}</AlertDialog.Title>
                <AlertDialog.Description className="admin-dialog-description">{description}</AlertDialog.Description>
                {error && <Message error>{error}</Message>}
                <div className="admin-dialog-footer">
                    <AlertDialog.Cancel asChild><Button variant="outline" disabled={pending}>Отмена</Button></AlertDialog.Cancel>
                    <AlertDialog.Action asChild>
                        <Button variant="danger" disabled={pending} onClick={event => {
                            event.preventDefault()
                            onConfirm()
                        }}>{pending ? 'Удаление…' : 'Удалить'}</Button>
                    </AlertDialog.Action>
                </div>
            </AlertDialog.Content>
        </AlertDialog.Portal>
    </AlertDialog.Root>
}

export function MenuContent({ children }: { children: ReactNode }) {
    const container = useAdminOverlay()
    return <DropdownMenu.Portal container={container}>
        <DropdownMenu.Content align="end" sideOffset={5} className="admin-menu">{children}</DropdownMenu.Content>
    </DropdownMenu.Portal>
}

export function MenuItem({ danger, ...props }: ComponentProps<typeof DropdownMenu.Item> & { danger?: boolean }) {
    return <DropdownMenu.Item className="admin-menu-item" data-danger={danger} {...props} />
}

export { Dialog, DropdownMenu }
