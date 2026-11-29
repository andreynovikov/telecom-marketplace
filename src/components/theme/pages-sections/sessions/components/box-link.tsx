import Link from 'next/link'
import Box from '@mui/material/Box'

export default function BoxLink({ href, title, target }: { href: string; title: React.ReactNode; target?: string }) {
  return (
    <Box
      href={href}
      component={Link}
      target={target}
      sx={{
        fontWeight: 600,
        borderColor: "grey.900",
        borderBottom: "1px solid"
      }}>
      {title}
    </Box>
  );
}
