import CorporateFooter from "@/components/corporate/CorporateFooter";
import type { Locale } from "@/lib/i18n";

export default function Footer({ locale }: { locale: Locale }) {
  return <CorporateFooter locale={locale} route="/" />;
}
