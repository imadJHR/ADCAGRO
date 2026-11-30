import type { ReactNode } from "react";
import SiteLayout, { siteMetadata } from "@/components/layout/SiteLayout";

export const metadata = siteMetadata("ar");

export default function Layout({ children }: { children: ReactNode }) {
  return <SiteLayout locale="ar">{children}</SiteLayout>;
}
