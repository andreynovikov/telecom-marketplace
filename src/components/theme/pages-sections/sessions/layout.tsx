"use client";

import { usePathname } from "next/navigation";
// LOCAL CUSTOM COMPONENTS

import BoxLink from "./components/box-link";
import LogoWithTitle from "./components/logo-title";
import LoginBottom from "./components/login-bottom";
// GLOBAL CUSTOM COMPONENTS

import { FlexRowCenter } from "@/components/theme/flex-box";
// COMMON STYLED COMPONENT

import { Wrapper } from "./styles";
export default function AuthLayout({
  children
}: { children: React.ReactNode }) {
  const pathname = usePathname();
  let BOTTOM_CONTENT = null;
// APPLIED FOR ONLY LOGIN PAGE

  if (pathname === "/login") {
    BOTTOM_CONTENT = <LoginBottom />;
  }
// APPLIED FOR ONLY REGISTER PAGE


  if (pathname === "/register") {
    BOTTOM_CONTENT = <FlexRowCenter sx={{ gap: 1, mt: 3 }}>
        Уже зарегистрированы?
        <BoxLink title="Войти" href="/login" />
      </FlexRowCenter>;
  }
// APPLIED FOR ONLY RESET PASSWORD PAGE


  if (pathname === "/reset-password") {
    return <FlexRowCenter sx={{ flexDirection: "column", minHeight: "100vh", px: 2 }}>
        <Wrapper elevation={3}>{children}</Wrapper>
      </FlexRowCenter>;
  }

  return <FlexRowCenter sx={{ flexDirection: "column", minHeight: "100vh", px: 2 }}>
      <Wrapper elevation={3}>
        {
        /* LOGO WITH TITLE AREA */
      }
        <LogoWithTitle />

        {
        /* FORM AREA */
      }
        {children}

        {
        /* RENDER BOTTOM CONTENT BASED ON CONDITION */
      }
        {BOTTOM_CONTENT}
      </Wrapper>
    </FlexRowCenter>;
}
