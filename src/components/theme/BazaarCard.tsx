"use client";

import Card from "@mui/material/Card";
import { styled}  from "@mui/material/styles";
// ===============================================


// ===============================================
const BazaarCard = styled(Card, {
  shouldForwardProp: prop => prop !== "hoverEffect"
})<{ hoverEffect?: boolean }>(({
  theme,
  hoverEffect
}) => ({
  overflow: "unset",
  borderRadius: "8px",
  transition: "all 250ms ease-in-out",
  "&:hover": { ...(hoverEffect && {
      boxShadow: theme.shadows[3]
    })
  }
}));
export default BazaarCard;
