import IconButton from "@mui/material/IconButton";
import Clear from "@mui/icons-material/Clear";
// LOCAL CUSTOM COMPONENTS

import { Paragraph } from "@/components/theme/Typography";
import { FlexBetween, FlexBox } from "@/components/theme/flex-box";
// CUSTOM ICON COMPONENT

import { IconShoppingBag } from '@tabler/icons-react'

import { rupluralize } from '@/lib'
// ==============================================================


// ==============================================================
export default function TopHeader({
  toggle,
  total
}: { toggle: () => void; total: number }) {
  return <FlexBetween sx={{ mx: 3, height: 74 }}>
      <FlexBox sx={{ gap: 1, alignItems: "center" }} color="secondary.main">
      { total > 0 && (
        <>
        <IconShoppingBag />
        <Paragraph sx={{ lineHeight: 0, fontWeight: 600 }}>
          {total} {rupluralize(total, ['позиция', 'позиции', 'позиций'])}
        </Paragraph>
        </>
        )}
      </FlexBox>

      <IconButton onClick={toggle}>
        <Clear />
      </IconButton>
    </FlexBetween>;
}
