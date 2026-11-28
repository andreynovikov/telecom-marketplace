import { makeSvgIcon } from '@/theme/icons'
import Link from "next/link";
import Image from "next/image"
import { Fragment } from "react";
import Box from "@mui/material/Box";
import Badge from "@mui/material/Badge";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
// MUI ICON COMPONENT

import Clear from "@mui/icons-material/Clear";

import { IconSearch, IconShoppingBag, IconUser } from '@tabler/icons-react'

// LOCAL CUSTOM COMPONENTS

import DialogDrawer from "./dialog-drawer";
// GLOBAL CUSTOM COMPONENTS

import { Paragraph } from "@/components/theme/Typography";
import { MobileMenu } from "@/components/theme/navbar/mobile-menu";
import { FlexBetween, FlexBox } from "@/components/theme/flex-box";
import { SearchInput } from "@/components/ui/search-box";
// GLOBAL CUSTOM HOOK

import { useCart } from "@/lib/cart";
// LOCAL CUSTOM HOOK

import logo from "../../../../public/images/si-logo-transparent.svg"

import useHeader from "../hooks/use-header";
export default function MobileHeader() {
  const {
    cart
  } = useCart();
  const {
    dialogOpen,
    sidenavOpen,
    searchBarOpen,
    toggleDialog,
    toggleSearchBar,
    toggleSidenav
  } = useHeader();
  const ICON_STYLE = {
    color: "grey.600",
    fontSize: 20
  };
  return (
    <Fragment>
        <FlexBetween sx={{ width: "100%" }}>
          {
          /* LEFT CONTENT - NAVIGATION ICON BUTTON */
        }
          <Box sx={{
            flex: 1
          }}>
            <MobileMenu />
          </Box>

          {
          /* MIDDLE CONTENT - LOGO */
        }
          <Link href="/">
            <Image height={44} src={logo} alt="logo" />
          </Link>

          {
          /* RIGHT CONTENT - LOGIN, CART, SEARCH BUTTON */
        }
          <FlexBox sx={{ justifyContent: "end", flex: 1 }}>
            <IconButton onClick={toggleSearchBar}>
              {/* use makeSvgIcon */}
              {makeSvgIcon(IconSearch, { sx: ICON_STYLE })}
            </IconButton>

            <IconButton onClick={toggleDialog}>
              {makeSvgIcon(IconUser, { sx: ICON_STYLE })}
            </IconButton>

            <Badge badgeContent={cart.length} color="primary">
              <IconButton onClick={toggleSidenav}>
                {makeSvgIcon(IconShoppingBag, { sx: ICON_STYLE })}
              </IconButton>
            </Badge>
          </FlexBox>
        </FlexBetween>

        {
        /* SEARCH FORM DRAWER */
      }
        <Drawer open={searchBarOpen} anchor="top" onClose={toggleSearchBar} sx={{
        zIndex: 9999
      }}>
          <Box
            sx={{
              width: "auto",
              padding: 2,
              height: "100vh"
            }}>
            <FlexBetween sx={{ mb: 1 }}>
              <Paragraph>Поиск</Paragraph>

              <IconButton onClick={toggleSearchBar}>
                <Clear />
              </IconButton>
            </FlexBetween>

            {
            /* CATEGORY BASED SEARCH FORM */
          }
            <SearchInput />
          </Box>
        </Drawer>

        {
        /* LOGIN FORM DIALOG AND CART SIDE BAR  */
      }
        <DialogDrawer dialogOpen={dialogOpen} sidenavOpen={sidenavOpen} toggleDialog={toggleDialog} toggleSidenav={toggleSidenav} />
      </Fragment>
  );
}
