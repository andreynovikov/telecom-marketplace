'use client'

import { cloneElement } from 'react'

import { usePathname } from "next/navigation";

import FlexBox from "@/components/theme/flex-box/flex-box";
import { Span } from "@/components/theme/Typography";

import { StyledNavLink } from "./styles";

export interface NavigationLinkProps {
  Icon: React.ReactElement<{ className?: string }>
  count?: number
  countIcon?: React.ReactNode
  href: string
  title: string
}

export default function NavigationLink({
    Icon,
    count,
    countIcon,
    href,
    title
}: NavigationLinkProps) {
    const pathname = usePathname()

    return <StyledNavLink href={href} key={title} isCurrentPath={pathname.endsWith(href)}>
        <FlexBox sx={{ alignItems: "center", gap: 1 }}>
            {Icon && cloneElement(Icon, { className: "nav-icon" })}
            <Span>{title}</Span>
        </FlexBox>

        <Span>{countIcon ? countIcon : count}</Span>
    </StyledNavLink>
}
