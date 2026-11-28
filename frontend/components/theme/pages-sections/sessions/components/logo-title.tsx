import Image from "next/image"

import { H5 } from "@/components/theme/Typography"
import FlexRowCenter from "@/components/theme/flex-box/flex-row-center"

import logo from "../../../../../public/images/si-logo-transparent.svg"

export default function LogoWithTitle() {
    return <FlexRowCenter sx={{ flexDirection: "column", gap: 1.5, mb: 4 }}>
        <Image src={logo} alt="logo" height={80} />
        <H5 sx={{ fontWeight: 700 }}>Добро пожаловать</H5>
    </FlexRowCenter>
}
