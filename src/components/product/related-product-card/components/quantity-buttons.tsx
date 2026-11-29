'use client'

import type { ProductSummary } from '@/lib/domain'

import Button from '@mui/material/Button'

import { FlexBox } from '@/components/theme/flex-box'

import { PlusIcon, MinusIcon } from '@/theme/icons'

import useProduct from '@/components/product/use-product'

export default function QuantityButtons({ product }: { product: ProductSummary }) {
    const {
        available,
        cartItem,
        handleCartAmountChange
    } = useProduct(product.id)

    if (!available)
        return null

    const quantity = cartItem?.quantity || 0

    const handleIncrementQuantity = () => {
        handleCartAmountChange(quantity + 1, 'add')
    }

    const handleDecrementQuantity = () => {
        handleCartAmountChange(quantity - 1, 'remove')
    }

    return <FlexBox sx={{ width: "30px", alignItems: "center", flexDirection: "column-reverse", justifyContent: quantity ? "space-between" : "flex-start" }} className="add-cart">
        {quantity == 0 && (
            <Button color="primary" variant="outlined" onClick={handleIncrementQuantity} sx={{ padding: "3px" }}>
                <PlusIcon fontSize="small" />
            </Button>
        )}

        {quantity > 0 && (
            <Button color="primary" variant="outlined" onClick={handleDecrementQuantity} sx={{ padding: "3px" }}>
                <MinusIcon fontSize="small" />
            </Button>
        )}
    </FlexBox>
}
