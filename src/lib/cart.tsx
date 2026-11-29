'use client'

import type { CartItem, EntityId } from '@/lib/domain'

import { createContext, useContext, useCallback, useEffect, useState, useMemo } from 'react'

import { authClient } from '@/lib/auth-client'

import { getCart, updateCart, deleteCart } from '@/components/cart/queries'
import { getContractors } from '@/components/contractor/queries'

interface MarketplaceCart {
    cart: CartItem[]
    available: boolean
    priceFactor: number
    total: number
    modify: (product: EntityId, quantity: number) => void
    clear: () => void
    refresh: () => void
}

const CartContext = createContext<MarketplaceCart | null>(null)

function CartProvider({ children }: { children: React.ReactNode }) {
    const [cart, setCart] = useState<CartItem[]>([])
    const [available, setAvailable] = useState(false)
    const [priceFactor, setPriceFactor] = useState(1)

    const userId = authClient.useSession().data?.user.id

    const setCartVerified = useCallback((result: CartItem[] | { error: unknown }) => {
        setAvailable(Array.isArray(result))
        setCart(Array.isArray(result) ? result : [])
    }, [])

    useEffect(() => {
        if (!userId) return
        let active = true
        getCart().then(result => {
            if (active) setCartVerified(result)
        })
        getContractors().then(result => {
            if (!active) return
            const priceFactor = result.reduce((priceFactor, contractor) => {
                if (contractor.price_factor === null)
                    return priceFactor
                const factor = Number(contractor.price_factor)
                return factor < priceFactor ? factor : priceFactor
            }, 1)
            setPriceFactor(priceFactor)
        })
        return () => {
            active = false
        }
    }, [userId, setCartVerified])

    const modify = useCallback((product: EntityId, quantity: number) => {
        updateCart(product, quantity).then((result) => setCartVerified(result))
    }, [setCartVerified])

    const refresh = useCallback(() => {
        void getCart().then(setCartVerified)
    }, [setCartVerified])

    const clear = useCallback(() => {
        deleteCart().then(() => setCartVerified([]))
    }, [setCartVerified])

    const contextValue = useMemo(() => ({
        cart: userId ? cart : [],
        available: Boolean(userId) && available,
        priceFactor: userId ? priceFactor : 1,
        total: userId ? cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0) : 0,
        modify,
        clear,
        refresh
    }), [userId, cart, available, priceFactor, modify, clear, refresh])

    return <CartContext.Provider value={contextValue}>{children}</CartContext.Provider>
}

function useCart() {
    const cart = useContext(CartContext)
    if (!cart)
        throw new Error('useCart requires CartProvider')

    return cart
}

export { CartProvider, useCart }
