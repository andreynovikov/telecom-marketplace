import type { MenuItem } from '@/lib/category-tree'
import Box from "@mui/material/Box"
import Accordion from "@mui/material/Accordion"
import AccordionSummary from "@mui/material/AccordionSummary"
import ExpandMore from "@mui/icons-material/ExpandMore"
// GLOBAL CUSTOM COMPONENTS

import { H6 } from "@/components/theme/Typography"
import { NavLink } from "@/components/theme/nav-link"
const ACCORDION_STYLES = {
  "&:not(:last-child)": {
    borderBottom: 0
  },
  "&:before": {
    display: "none"
  }
}
const ACCORDION_SUMMARY_STYLES = {
  padding: 0,
  minHeight: 48,
  boxShadow: "none",
  "& .Mui-expanded": {
    color: "primary.main",
    margin: 0
  },
  "& .MuiAccordionSummary-expandIconWrapper.Mui-expanded": {
    margin: 0,
    "& .MuiSvgIcon-root": {
      color: "primary.main"
    }
  }
}
export const renderLevels = (data: MenuItem[], handleClose: () => void) => {
  return data.map((item, index) => {
    if (item.children?.length) {
      return (
        <Accordion square key={index} elevation={0} disableGutters sx={ACCORDION_STYLES}>
          <AccordionSummary expandIcon={<ExpandMore />} sx={ACCORDION_SUMMARY_STYLES}>
            <H6>{item.name}</H6>
          </AccordionSummary>

          <Box sx={{
            mx: 2
          }}>{renderLevels(item.children, handleClose)}</Box>
        </Accordion>
      );
    }

    if (item.extLink && item.path) {
      return <H6 key={index} sx={{ py: 1 }}>
        <NavLink href={item.path}>{item.name}</NavLink>
      </H6>
    }

    if (item.path) {
      return (
        <Box key={index} sx={{
          py: 1
        }}>
          <NavLink href={item.path} onClick={handleClose}>
            {item.name}
          </NavLink>
        </Box>
      );
    }

    return null
  });
}
