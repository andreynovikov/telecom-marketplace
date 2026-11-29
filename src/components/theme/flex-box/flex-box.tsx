import Box from "@mui/material/Box";
export default function FlexBox({
  children,
  ...props
}: import('@mui/material/Box').BoxProps) {
  return (
    <Box
      {...props}
      sx={[{
        display: "flex"
      }, ...(Array.isArray(props.sx) ? props.sx : [props.sx])]}>
        {children}
      </Box>
  );
}
