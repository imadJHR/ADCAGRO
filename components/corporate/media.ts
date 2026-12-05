import { existsSync } from "node:fs";
import path from "node:path";
import type { CorporateMediaSlot } from "@/lib/content/about";

/* Server-only lookup keeps missing media from producing broken image URLs. */
export function corporateAssetExists(src: string): boolean {
  if (!src.startsWith("/")) return false;
  return existsSync(path.join(process.cwd(), "public", src));
}

export interface ResolvedCorporateMedia {
  src: string;
  alt: string;
  caption: [string, string];
}

export function resolveCorporateMedia(slot: CorporateMediaSlot): ResolvedCorporateMedia | null {
  if (corporateAssetExists(slot.src)) {
    return { src: slot.src, alt: slot.alt, caption: slot.caption };
  }

  return null;
}
