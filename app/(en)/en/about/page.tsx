import AboutPage from "@/components/corporate/AboutPage";
import { aboutMetadata } from "@/components/corporate/metadata";

export const metadata = aboutMetadata("en");

export default function Page() {
  return <AboutPage locale="en" />;
}
