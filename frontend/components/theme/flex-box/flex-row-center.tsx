import Box from "@mui/material/Box";
export default function FlexRowCenter({
  children,
  ...props
}: import('@mui/material/Box').BoxProps) {
  return (
    <Box
      {...props}
      sx={[{
        display: "flex",
        justifyContent: "center",
        alignItems: "center"
      }, ...(Array.isArray(props.sx) ? props.sx : [props.sx])]}>
        {children}
      </Box>
  );
}
