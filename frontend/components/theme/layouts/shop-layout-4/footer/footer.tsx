import Link from "next/link";
import Divider from "@mui/material/Divider";
// GLOBAL CUSTOM COMPONENTS

import { Paragraph } from "@/components/theme/Typography";
// STYLED COMPONENT

import { StyledRoot } from "./styles";
export default function Footer() {
  return <StyledRoot>
      <Divider />

      <div className="links">
        <Link href="/legal/privacy-policy">Политика конфиденциальности</Link>
      </div>

      <Paragraph>© {new Date().getFullYear()} Синапс Телеком</Paragraph>
    </StyledRoot>;
}
