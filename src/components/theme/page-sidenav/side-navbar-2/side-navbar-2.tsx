"use client";

import type { MenuItem } from '@/lib/category-tree'
import { usePathname, useRouter } from "next/navigation";
// GLOBAL CUSTOM COMPONENT

import Scrollbar from "@/components/theme/scrollbar";
// LOCAL CUSTOM COMPONENT

import ButtonContent from "./components/button-content";
import SidebarAccordion from "./components/sidebar-accordion";
// STYLED COMPONENTS

import { NavItemButton } from "./styles";
// CUSTOM DATA MODEL


// ==============================================================
export default function SideNavbarTwo({
  navigation
}: { navigation: MenuItem[] }) {
  const router = useRouter();
  const pathname = usePathname();
// HANDLE ACTIVE CURRENT PAGE

  const activeRoute = (path: string | undefined) => pathname === path ? 1 : 0;
// HANDLE NAVIGATE TO ANOTHER ROUTE & CLOSE SIDEBAR DRAWER IN MOBILE DEVICE


  const handleNavigation = (path: string | undefined) => {
    if (path) router.push(path);
  };

  const renderLevels = (data: MenuItem[]) => {
    return data.map(item => {
      if (item.children?.length) {
        return <SidebarAccordion key={item.name} item={item}>
            {renderLevels(item.children)}
          </SidebarAccordion>;
      }

      return <NavItemButton disableRipple disableTouchRipple key={item.name} active={activeRoute(item.path)} onClick={() => handleNavigation(item.path)}>
          <ButtonContent name={item.name} icon={item.icon} />
        </NavItemButton>;
    });
  };

  return <Scrollbar autoHide clickOnTrack={false} sx={{
    overflowX: "hidden",
    noheight: "calc(100dvh - (120px + 87px))"
  }}>
      {renderLevels(navigation)}
    </Scrollbar>;
}
