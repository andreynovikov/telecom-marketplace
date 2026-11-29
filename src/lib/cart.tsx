'use client'

import type { CartItem, EntityId } from '@/lib/domain'

import { createContext, useContext, useCallback, useEffect, useState, useMemo, useReducer } from 'react'

import { useSession } from 'next-auth/react'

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
    //const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
    const [cart, setCart] = useState<CartItem[]>([])
    const [available, setAvailable] = useState(false)
    const [priceFactor, setPriceFactor] = useState(1)

    const session = useSession()

    const setCartVerified = (result: CartItem[] | { error: unknown }) => {
        setAvailable(Array.isArray(result))
        if (Array.isArray(result))
            setCart(result)
    }

    useEffect(() => {
        setAvailable(session.status === 'authenticated')
        if (session.status === 'authenticated') {
            getCart().then(result => setCartVerified(result))
            getContractors().then(result => {
                const priceFactor = result.reduce((priceFactor, contractor) => {
                    if (contractor.price_factor === null)
                        return priceFactor
                    const factor = Number(contractor.price_factor)
                    return factor < priceFactor ? factor : priceFactor
                }, 1)
                setPriceFactor(priceFactor)
            })
        }
    }, [session])

    const modify = useCallback((product: EntityId, quantity: number) => {
        updateCart(product, quantity).then((result) => setCartVerified(result))
    }, [])

    const refresh = useCallback(() => {
        void getCart().then(setCartVerified)
    }, [])

    const clear = useCallback(() => {
        deleteCart().then(() => setCartVerified([]))
    }, [])

    const contextValue = useMemo(() => ({
        cart,
        available,
        priceFactor,
        total: cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0),
        modify,
        clear,
        refresh
    }), [cart, available, priceFactor, modify, clear, refresh])

    return <CartContext.Provider value={contextValue}>{children}</CartContext.Provider>
}

function useCart() {
    const cart = useContext(CartContext)
    if (!cart)
        throw new Error('useCart requires CartProvider')

    return cart
}

export { CartProvider, useCart }
