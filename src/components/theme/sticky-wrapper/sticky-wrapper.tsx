import Container from "@mui/material/Container";
// STYLED COMPONENTS

import { ContentWrapper } from "./styles";
// ==============================================================


// ==============================================================
export default function StickyWrapper({
  SideNav,
  children
}: { SideNav?: React.ReactNode; children: React.ReactNode }) {
  return <Container>
      <ContentWrapper>
        <div className="sidebar">{SideNav}</div>
        <div className="content">{children}</div>
      </ContentWrapper>
    </Container>;
}
