"use client";

import Box from "@mui/material/Box";
import { styled}  from "@mui/material/styles";
type TypographyProps = import('@mui/material/Box').BoxProps & { ellipsis?: boolean }

import clsx from "clsx";
// ==============================================================


// ==============================================================
const StyledBox = styled(Box, {
  shouldForwardProp: prop => prop !== "ellipsis"
})<{ ellipsis?: number }>(({
  ellipsis
}) => ({ ...(ellipsis && {
    overflow: "hidden",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis"
  })
}));
export function H1(props: TypographyProps) {
  const {
    ellipsis,
    children,
    className,
    ...others
  } = props;
  return <StyledBox sx={{ fontSize: 30, fontWeight: 700 }} component="h1" ellipsis={ellipsis ? 1 : 0} {...className && {
    className: clsx({
      [className]: true
    })
  }} {...others}>
      {children}
    </StyledBox>;
}
export function H2(props: TypographyProps) {
  const {
    ellipsis,
    children,
    className,
    ...others
  } = props;
  return <StyledBox sx={{ fontSize: 25, fontWeight: 700 }} component="h2" ellipsis={ellipsis ? 1 : 0} {...className && {
    className: clsx({
      [className]: true
    })
  }} {...others}>
      {children}
    </StyledBox>;
}
export function H3(props: TypographyProps) {
  const {
    ellipsis,
    children,
    className,
    ...others
  } = props;
  return <StyledBox sx={{ fontSize: 20, fontWeight: 700 }} component="h3" ellipsis={ellipsis ? 1 : 0} {...className && {
    className: clsx({
      [className]: true
    })
  }} {...others}>
      {children}
    </StyledBox>;
}
export function H4(props: TypographyProps) {
  const {
    ellipsis,
    children,
    className,
    ...others
  } = props;
  return <StyledBox sx={{ fontSize: 17, fontWeight: 600 }} component="h4" ellipsis={ellipsis ? 1 : 0} {...className && {
    className: clsx({
      [className]: true
    })
  }} {...others}>
      {children}
    </StyledBox>;
}
export function H5(props: TypographyProps) {
  const {
    ellipsis,
    children,
    className,
    ...others
  } = props;
  return <StyledBox sx={{ fontSize: 16, lineHeight: 1, fontWeight: 600 }} component="h5" ellipsis={ellipsis ? 1 : 0} {...className && {
    className: clsx({
      [className]: true
    })
  }} {...others}>
      {children}
    </StyledBox>;
}
export function H6(props: TypographyProps) {
  const {
    ellipsis,
    children,
    className,
    ...others
  } = props;
  return <StyledBox sx={{ fontSize: 14, fontWeight: 600 }} component="h6" ellipsis={ellipsis ? 1 : 0} {...className && {
    className: clsx({
      [className]: true
    })
  }} {...others}>
      {children}
    </StyledBox>;
}
export function Paragraph(props: TypographyProps) {
  const {
    ellipsis,
    children,
    className,
    ...others
  } = props;
  return <StyledBox sx={{ fontSize: 14, fontWeight: 400 }} component="p" ellipsis={ellipsis ? 1 : 0} {...className && {
    className: clsx({
      [className]: true
    })
  }} {...others}>
      {children}
    </StyledBox>;
}
export function Small(props: TypographyProps) {
  const {
    ellipsis = false,
    children,
    className,
    ...others
  } = props;
  return <StyledBox sx={{ fontSize: 12, fontWeight: 400 }} component="small" ellipsis={ellipsis ? 1 : 0} {...className && {
    className: clsx({
      [className]: true
    })
  }} {...others}>
      {children}
    </StyledBox>;
}
export function Span(props: TypographyProps) {
  const {
    ellipsis = false,
    children,
    className,
    ...others
  } = props;
  return <StyledBox component="span" ellipsis={ellipsis ? 1 : 0} {...className && {
    className: clsx({
      [className]: true
    })
  }} {...others}>
      {children}
    </StyledBox>;
}
export function Tiny(props: TypographyProps) {
  const {
    ellipsis = false,
    children,
    className,
    ...others
  } = props;
  return <StyledBox component="small" sx={{ fontSize: 10, fontWeight: 400 }} ellipsis={ellipsis ? 1 : 0} {...className && {
    className: clsx({
      [className]: true
    })
  }} {...others}>
      {children}
    </StyledBox>;
}
