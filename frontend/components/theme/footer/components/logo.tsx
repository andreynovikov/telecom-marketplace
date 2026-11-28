import Link from "next/link";
import NextImage from "next/image"
import { Paragraph } from "@/components/theme/Typography";

export default function LogoSection() {
  return <>
      <Link href="/">
        <NextImage width={40} height={40} style={{ marginBottom: 20 }} src="/images/si-logo-w.svg" alt="logo" />
      </Link>

      <Paragraph sx={{ mb: 2.5 }} color="grey.500">
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Auctor libero id et, in gravida.
        Sit diam duis mauris nulla cursus. Erat et lectus vel ut sollicitudin elit at amet.
      </Paragraph>
    </>
}
