import Divider from "@mui/material/Divider";

import { H5, Paragraph } from "@/components/theme/Typography";
import { NavLink } from "@/components/theme/nav-link";
import { aboutNavigation } from "@/components/theme/navbar/about-navigation";

import { StyledRoot } from "./styles";

export default function Footer() {
  return <StyledRoot>
      <Divider />

      <nav className="about-links" aria-labelledby="sidebar-about-heading">
        <H5 id="sidebar-about-heading" sx={{ mt: 2, mb: 1 }}>{aboutNavigation.name}</H5>
        {aboutNavigation.children.map(({ name, path }) => (
          <NavLink key={path} href={path}>{name}</NavLink>
        ))}
      </nav>

      <Paragraph sx={{ mt: 1 }}>© {new Date().getFullYear()} Синапс Телеком</Paragraph>
    </StyledRoot>;
}
