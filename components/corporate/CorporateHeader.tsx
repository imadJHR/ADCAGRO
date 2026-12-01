import Header from "@/components/layout/Header";
import type { Locale } from "@/lib/i18n";
import type { CorporateRoute } from "@/lib/content/corporate-routes";

export default function CorporateHeader({ locale, route = "/about" }: { locale: Locale; route?: CorporateRoute }) {
  return <Header locale={locale} route={route} />;
}
