import Image from "next/image";
// GLOBAL CUSTOM COMPONENTS

import { FlexBox } from "@/components/theme/flex-box";
import { Paragraph } from "@/components/theme/Typography";
export default function EmptyCartView() {
  return <FlexBox sx={{ alignItems: "center", flexDirection: "column", justifyContent: "center", height: "calc(100% - 74px)" }}>
      <Image width={90} height={100} alt="banner" src="/assets/images/logos/shopping-bag.svg" />

      <Paragraph sx={{ fontSize: 15, mt: 2, textAlign: "center", maxWidth: 200 }} color="grey.600">
        Ваша корзина пуста
      </Paragraph>
    </FlexBox>;
}
