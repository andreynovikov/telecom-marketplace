import Link from "next/link";
// GLOBAL CUSTOM COMPONENT

import { Small } from "@/components/theme/Typography";
// ==============================================================


// ==============================================================
export default function NavLink2({
  url,
  color,
  title = "SHOP NOW",
  borderColor = "primary.600"
}: { url: string; color?: string; title?: string; borderColor?: string }) {
  return <Link href={url}>
      <Small sx={{ fontWeight: "700" }}  color={color} >
        {title}
      </Small>
    </Link>;
}
