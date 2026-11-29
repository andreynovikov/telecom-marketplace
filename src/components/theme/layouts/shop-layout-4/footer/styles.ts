"use client";

import { styled}  from "@mui/material/styles";
export const StyledRoot = styled("div")({
  paddingBlock: 8,
  ".about-links a": {
    display: "flex",
    alignItems: "center",
    minHeight: 44,
    paddingInlineStart: "0.6rem",
  }
});
