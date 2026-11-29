import { makeSvgIcon } from '@/theme/icons'
import { authClient } from '@/lib/auth-client'

import Badge from "@mui/material/Badge"
import IconButton from "@mui/material/IconButton"

import UserMenu from './user-menu'

import { IconShoppingBag, IconUser } from '@tabler/icons-react'

import { useCart } from '@/lib/cart'

export default function LoginCartButtons({
    toggleDialog,
    toggleSidenav
}: { toggleDialog: () => void; toggleSidenav: () => void }) {
    const { data } = authClient.useSession()
    const { cart } = useCart()

    const ICON_COLOR = { color: "grey.600" }

    return <div>
        {data?.user ? (
            <UserMenu admin={data.user.admin} render={handler => <IconButton onClick={e => handler(e)}>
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
