import { makeSvgIcon } from '@/theme/icons'
import { useSession } from 'next-auth/react'

import Badge from "@mui/material/Badge"
import IconButton from "@mui/material/IconButton"

import UserMenu from './user-menu'

import { IconShoppingBag, IconUser } from '@tabler/icons-react'

import { useCart } from '@/lib/cart'

export default function LoginCartButtons({
    toggleDialog,
    toggleSidenav
}: { toggleDialog: () => void; toggleSidenav: () => void }) {
    const { data, status } = useSession()
    const { cart } = useCart()

    const ICON_COLOR = { color: "grey.600" }

    return <div>
        {status === "authenticated" ? (
            <UserMenu user={data?.user} render={handler => <IconButton onClick={e => handler(e)}>
                {makeSvgIcon(IconUser, { sx: ICON_COLOR })}
            </IconButton>} />

        ) : (
            <IconButton onClick={toggleDialog}>
                {makeSvgIcon(IconUser, { sx: ICON_COLOR })}
            </IconButton>
        )}
        <Badge badgeContent={cart.length} color="primary">
            <IconButton onClick={toggleSidenav}>
                {makeSvgIcon(IconShoppingBag, { sx: ICON_COLOR })}
            </IconButton>
        </Badge>
    </div>
}
