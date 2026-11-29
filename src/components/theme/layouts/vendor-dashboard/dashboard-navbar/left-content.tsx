import Link from "next/link";
import { Fragment } from "react";
// CUSTOM ICON COMPONENTS

import { IconLayoutSidebarLeftExpand, IconWorld } from '@tabler/icons-react'

import { makeSvgIcon } from '@/theme/icons'

// LOCAL CUSTOM HOOKS

import { useLayout } from "../dashboard-layout-context";
// STYLED COMPONENTS

import { CustomButton, ToggleWrapper } from "./styles";

const ToggleIcon = (props: import('@mui/material/SvgIcon').SvgIconProps) => makeSvgIcon(IconLayoutSidebarLeftExpand, props)
const GlobeIcon = (props: import('@mui/material/SvgIcon').SvgIconProps) => makeSvgIcon(IconWorld, props)

export default function LeftContent() {
  const {
    handleOpenMobileSidebar
  } = useLayout();
  return <Fragment>
      <ToggleWrapper onClick={handleOpenMobileSidebar}>
        <ToggleIcon />
      </ToggleWrapper>

      <CustomButton LinkComponent={Link} href="/" startIcon={<GlobeIcon />}>
        Открыть сайт
      </CustomButton>
    </Fragment>;
}
