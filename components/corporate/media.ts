import { existsSync } from "node:fs";
import path from "node:path";
import type { CorporateMediaSlot } from "@/lib/content/about";

/*
 * Server-only helper: the commissioned photograph wins as soon as its file
 * exists. Until then, a temporary legacy photograph is used if one is wired,
 * and the designed plate is the last resort. No code change is needed when the
 * new asset lands.
 */
export function corporateAssetExists(src: string): boolean {
  if (!src.startsWith("/")) return false;
  return existsSync(path.join(process.cwd(), "public", src));
}

export interface ResolvedCorporateMedia {
  src: string;
  alt: string;
  caption: [string, string];
  temporary: boolean;
}

export function resolveCorporateMedia(slot: CorporateMediaSlot): ResolvedCorporateMedia | null {
  if (corporateAssetExists(slot.src)) {
    return { src: slot.src, alt: slot.alt, caption: slot.caption, temporary: false };
  }

  if (slot.temp && corporateAssetExists(slot.temp.src)) {
    return {
      src: slot.temp.src,
      alt: slot.temp.alt,
      caption: slot.temp.caption ?? slot.caption,
      temporary: true,
    };
  }

  return null;
}
