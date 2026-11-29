"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { styled}  from "@mui/material/styles";
import clsx from "clsx";
// STYLED COMPONENT

const StyledLink = styled(Link, {
  shouldForwardProp: prop => prop !== "active"
})<{ active?: number | boolean }>(({
  theme,
  active
}) => ({
  position: "relative",
  transition: "color 150ms ease-in-out",
  color: active ? theme.palette.primary.main : "inherit",
  "&:hover": {
    color: `${theme.palette.primary.main} !important`
  }
}));
// ==============================================================


// ==============================================================
export default function NavLink({
  href,
  children,
  style,
  className,
  isCurrentPath,
  ...props
}: Omit<React.ComponentProps<typeof Link>, "as" | "href"> & { href: string; isCurrentPath?: boolean }) {
  const pathname = usePathname();
// CHECK CURRENT ROUTE

  const checkRouteMatch = () => {
    if (href === "/") return pathname === href;
    return pathname.endsWith(href);
  };

  return <StyledLink href={href} style={style} className={clsx(className)} active={isCurrentPath ?? checkRouteMatch()} {...props}>
      {children}
    </StyledLink>;
}
