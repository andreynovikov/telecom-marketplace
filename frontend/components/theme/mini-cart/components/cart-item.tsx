import type { CartItem } from '@/lib/domain'

import Link from "next/link"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import Avatar from "@mui/material/Avatar"
import IconButton from "@mui/material/IconButton"
// MUI ICON COMPONENTS

import Add from "@mui/icons-material/Add"
import Close from "@mui/icons-material/Close"
import Remove from "@mui/icons-material/Remove"

import { IconCamera } from '@tabler/icons-react'

// GLOBAL CUSTOM COMPONENTS

import LazyImage from "@/components/theme/LazyImage"
import { FlexBox } from "@/components/theme/flex-box"
import { H6, Tiny } from "@/components/theme/Typography"

// CUSTOM DATA MODEL

import { currency } from '@/lib'

// ==============================================================
export default function MiniCartItem({
  item,
  priceFactor,
  handleCartAmountChange
}: { item: CartItem; priceFactor: number; handleCartAmountChange: (amount: number, product: number) => () => void }) {
  const image = item.product.images?.[0]
  return (
    <FlexBox sx={{ py: 2, px: 2.5, alignItems: "center", borderBottom: "1px solid", borderColor: "divider" }} key={item.id}>
      <FlexBox sx={{ alignItems: "center", flexDirection: "column", display: 'none' }}>
        <Button size="small" color="primary" variant="outlined" onClick={handleCartAmountChange(item.quantity + 1, item.product.id)} sx={{
          height: 28,
          width: 28,
          borderRadius: 50
        }}>
          <Add fontSize="small" />
        </Button>

        <H6 sx={{ my: "3px" }}>{item.quantity}</H6>

        <Button size="small" color="primary" variant="outlined" disabled={item.quantity === 1} onClick={handleCartAmountChange(item.quantity - 1, item.product.id)} sx={{
          height: 28,
          width: 28,
          borderRadius: 50
        }}>
          <Remove fontSize="small" />
        </Button>
      </FlexBox>

      <Link href={`/product/${item.product.id}`}>
        <Avatar alt={item.product.name} sx={{
          mx: 1,
          width: 75,
          height: 75
        }}>
          {image ? (
            <LazyImage
              alt={item.product.name}
              src={`${process.env.NEXT_PUBLIC_MEDIA_ROOT}${image.src}`}
              width={image.width}
              height={image.height}
              sx={{ objectFit: "contain" }} />
          ) : (
            <IconCamera color='grey' size={40} strokeWidth={1.5} />
          )}
        </Avatar>
      </Link>

      <Box
        sx={{
          flex: "1",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          overflow: "hidden"
        }}>
        <Link href={`/product/${item.product.id}`}>
          <H6 ellipsis className="title">
            {item.product.name}
          </H6>
        </Link>

        { /*
          <Tiny color="grey.600">
            {item.product.price} x {item.quantity}
          </Tiny>
          */
        }

        <H6 color="primary.main" sx={{ mt: 0.5 }}>
          {currency(item.quantity * item.product.price * priceFactor)}
        </H6>
      </Box>

      <IconButton size="small" onClick={handleCartAmountChange(0, item.product.id)} sx={{
        marginLeft: 2.5
      }}>
        <Close fontSize="small" />
      </IconButton>
    </FlexBox>
  );
}
