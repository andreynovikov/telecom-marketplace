'use client'

import type { LoginUser } from '@/lib/domain'

import { useCallback, useEffect, useState } from 'react'
import { styled } from '@mui/material/styles'

import UserMenuItem from './user-menu-item'

import { IconLayoutDashboard, IconLogout, IconUser } from '@tabler/icons-react'

import { logout } from '@/lib/actions'

const Wrapper = styled("span", {
    shouldForwardProp: prop => prop !== "open"
})<{ open?: boolean }>(({
    open,
    theme: {
        direction
    }
}) => ({
    cursor: "pointer",
    position: "relative",
    "& .dropdown-icon": {
        transition: "all 250ms ease-in-out",
        transform: `rotate(${open ? direction === "rtl" ? "-90deg" : "90deg" : "0deg"})`
    }
}));

const StyledRoot = styled("div", {
    shouldForwardProp: prop => prop !== "position" && prop !== "open"
})<{ position?: 'absolute' | 'relative'; open?: boolean }>(({
    theme,
    position,
    open
}) => ({
    left: "auto",
    zIndex: 98,
    right: 0,
    borderRadius: 4,
    padding: "0.5rem 0px",
    transformOrigin: "top",
    boxShadow: theme.shadows[2],
    position: position || "unset",
    transition: "all 250ms ease-in-out",
    transform: open ? "scaleY(1)" : "scaleY(0)",
    backgroundColor: theme.palette.background.paper,
    top: position === "absolute" ? "calc(100% + 0.7rem)" : "0.5rem"
}));

export default function UserMenu({ user, render }: { user?: LoginUser; render: (onClick: React.MouseEventHandler<HTMLButtonElement>) => React.ReactNode }) {
    const [open, setOpen] = useState(false);

    const onClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setOpen(open => !open);
    };

    const handleDocumentClick = useCallback(() => setOpen(false), []);
    useEffect(() => {
        window.addEventListener("click", handleDocumentClick);
        return () => window.removeEventListener("click", handleDocumentClick);
    }, [handleDocumentClick]);

    return <Wrapper open={open}>
        {render(onClick)}

        <StyledRoot open={open} position="absolute">
            {user?.admin ? (
                <UserMenuItem href="/admin/contractors/providers" icon={IconLayoutDashboard} title="Панель управления" />
            ) : (
                <UserMenuItem href="/user/profile" icon={IconUser} title="Профиль" />
            )}
            <UserMenuItem onClick={async () => await logout()} icon={IconLogout} title="Выйти" />
        </StyledRoot>
    </Wrapper>
}
