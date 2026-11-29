import type { MenuItem } from '@/lib/category-tree'
import Box from "@mui/material/Box";

// STYLED COMPONENT
import { ListIconWrapper } from "../styles";
// CUSTOM ICON COMPONENTS

//import Icons from "icons/grocery-4";
// ==============================================================


// ==============================================================
export default function ButtonContent({
  icon,
  name
}: Pick<MenuItem, 'name' | 'icon'>) {
  const Icon = icon || null;
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center"
      }}>
        {Icon ? <ListIconWrapper>
            <Icon />
          </ListIconWrapper> : <Box sx={{
          marginRight: "0.6rem"
        }} />}

        {name}
      </Box>
  );
}
