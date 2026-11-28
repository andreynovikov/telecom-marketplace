
// GLOBAL CUSTOM COMPONENTS
import { H3 } from "@/components/theme/Typography";
// ==============================================================


// ==============================================================
export default function PageWrapper({
  children,
  title
}: { children: React.ReactNode; title: React.ReactNode }) {
  return <div className="pt-2 pb-2">
      <H3 sx={{ mb: 2 }}>{title}</H3>

      {children}
    </div>;
}
