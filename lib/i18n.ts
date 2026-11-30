import { coreArabic } from "./i18n-core";
import { restArabic } from "./i18n-rest";

export type Locale = "ar" | "en";

export function tr(locale: Locale, text: string): string {
  return locale === "ar" ? (restArabic[text] ?? coreArabic[text] ?? text) : text;
}
