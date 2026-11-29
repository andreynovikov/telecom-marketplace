import Box from "@mui/material/Box";
export default function FlexBetween({
  children,
  ...props
}: import('@mui/material/Box').BoxProps) {
  return (
    <Box
      {...props}
      sx={[{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between"
      }, ...(Array.isArray(props.sx) ? props.sx : [props.sx])]}>
        {children}
      </Box>
  );
}
