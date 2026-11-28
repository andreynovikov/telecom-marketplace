import Link from "next/link";
import NextImage from "next/image";
import { styled}  from "@mui/material/styles";
import { Fragment } from "react";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import clsx from "clsx";
// LOCAL CUSTOM HOOKS

import useHeader from "./hooks/use-header";
// GLOBAL CUSTOM COMPONENTS

import LazyImage from "@/components/theme/LazyImage";
import FlexBox from "@/components/theme/flex-box/flex-box";
// LOCAL CUSTOM COMPONENTS

import MobileHeader from "./components/mobile-header";
import DialogDrawer from "./components/dialog-drawer";
import LoginCartButtons from "./components/login-cart-buttons";
import { layoutConstant } from "@/theme/constants"
// STYLED COMPONENTS

import { HeaderWrapper, StyledContainer } from "./styles";
// ==============================================================


// ==============================================================
import logo from '../../../public/images/si-logo-transparent.svg'

const LogoImage = styled(NextImage)({
    height: layoutConstant.headerHeight / 2,
    width: 'auto',
})

export default function Header({
    isFixed,
    className,
    midSlot
}: { isFixed?: boolean; className?: string; midSlot?: React.ReactNode }) {
    const theme = useTheme()
    const downMd = useMediaQuery(theme.breakpoints.down(1150))
    const {
        dialogOpen,
        sidenavOpen,
        toggleDialog,
        toggleSidenav
    } = useHeader()

    const CONTENT_FOR_LARGE_DEVICE = <Fragment>
        <FlexBox sx={{ minWidth: 100, alignItems: "center" }}>
            <Link href="/">
                <LogoImage src={logo} alt="logo" />
            </Link>
        </FlexBox>

        {
            /* SEARCH FORM | NAVIGATION */
        }
        {midSlot}

        <LoginCartButtons toggleDialog={toggleDialog} toggleSidenav={toggleSidenav} />
        <DialogDrawer dialogOpen={dialogOpen} sidenavOpen={sidenavOpen} toggleDialog={toggleDialog} toggleSidenav={toggleSidenav} />
    </Fragment>

    return <HeaderWrapper className={clsx(className)}>
        <StyledContainer>{downMd ? <MobileHeader /> : CONTENT_FOR_LARGE_DEVICE}</StyledContainer>
    </HeaderWrapper>
}
