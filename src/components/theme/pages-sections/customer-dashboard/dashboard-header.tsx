'use client'

import { cloneElement } from 'react'

import Link from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { styled } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
// MUI ICON COMPONENTS

import { Menu } from "@mui/icons-material";
// GLOBAL CUSTOM COMPONENTS

import SideNav from "@/components/theme/side-nav";
import { H2 } from "@/components/theme/Typography";
import FlexBox from "@/components/theme/flex-box/flex-box";
import { Navigation } from "@/components/theme/layouts/customer-dashboard";
import { IconButton } from "@mui/material";

// STYLED COMPONENT

const StyledBox = styled("div")(({
  theme
}) => ({
  display: "flex",
  marginTop: theme.spacing(-2),
  marginBottom: theme.spacing(3),
  "& .headerHold": {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "space-between"
  },
  "& .icon": {
    color: theme.palette.primary.main
  },
  [theme.breakpoints.up("md")]: {
    "& .sidenav": {
      display: "none"
    }
  },
  [theme.breakpoints.down("md")]: {
    flexDirection: "column"
  }
}));
// ==============================================================


// ==============================================================
export default function DashboardHeader({
  title,
  buttonText,
  href,
  Icon
}: { title: React.ReactNode; buttonText?: string; href?: string; Icon?: React.ReactElement<{ className?: string }> }) {
  const isTablet = useMediaQuery(theme => theme.breakpoints.down(1025));

  const HEADER_LINK = <Button href={href ?? "#"} color="primary" component={Link} sx={{
    bgcolor: "primary.light",
    textTransform: "none",
    px: 4
  }}>
      {buttonText}
    </Button>;
  return (
    <StyledBox>
        <FlexBox sx={{ mt: 2 }} className="headerHold">
          <FlexBox sx={{ alignItems: "center", gap: 1.5 }}>
            {Icon && cloneElement(Icon, { className: "icon" })}

            <H2 sx={{ my: 0, lineHeight: 1 }} ellipsis>
              {title}
            </H2>
          </FlexBox>

          <div className="sidenav">
            <SideNav position="left" handler={close => <IconButton onClick={close}>
                  <Menu fontSize="small" />
                </IconButton>}>
              <Navigation />
            </SideNav>
          </div>

          {!isTablet && buttonText ? HEADER_LINK : null}
        </FlexBox>

        {isTablet && buttonText ? <Box sx={{
          mt: 2
        }}>{HEADER_LINK}</Box> : null}
      </StyledBox>
  );
}
