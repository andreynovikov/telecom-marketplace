import { Fragment } from "react";
import Dialog from "@mui/material/Dialog";
import Drawer from "@mui/material/Drawer";
import useMediaQuery from "@mui/material/useMediaQuery";
// LOGIN FORM

import LoginPageView from "@/components/theme/pages-sections/sessions/page-view/login";
// GLOBAL CUSTOM COMPONENTS

import { MiniCart } from "@/components/theme/mini-cart";
// LOGIN PAGE SECTIONS

import { Wrapper } from "@/components/theme/pages-sections/sessions/styles";
import LogoWithTitle from "@/components/theme/pages-sections/sessions/components/logo-title";
import LoginBottom from "@/components/theme/pages-sections/sessions/components/login-bottom";
// ==============================================================


// ==============================================================
export default function DialogDrawer(props: { dialogOpen: boolean; sidenavOpen: boolean; toggleDialog: () => void; toggleSidenav: () => void }) {
  const {
    dialogOpen,
    sidenavOpen,
    toggleDialog,
    toggleSidenav
  } = props;
  const isMobile = useMediaQuery(theme => theme.breakpoints.down("xs"));
  return <Fragment>
      <Dialog scroll="body" open={dialogOpen} fullWidth={isMobile} onClose={toggleDialog} sx={{
      zIndex: 9999
    }}>
        <Wrapper>
          <LogoWithTitle />
          <LoginPageView closeDialog={toggleDialog} />
          <LoginBottom />
        </Wrapper>
      </Dialog>

      <Drawer open={sidenavOpen} anchor="right" onClose={toggleSidenav} sx={{
      zIndex: 9999
    }}>
        <MiniCart toggleSidenav={toggleSidenav} />
      </Drawer>
    </Fragment>;
}
