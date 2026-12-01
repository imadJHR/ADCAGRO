import { existsSync } from "node:fs";
import path from "node:path";

/*
 * Server-only helper: the About page ships with an exclusive photography
 * direction but no final photographs. A slot activates as soon as its file is
 * dropped into /public, so the client can commission the images without any
 * code change.
 */
export function corporateAssetExists(src: string): boolean {
  if (!src.startsWith("/")) return false;
  return existsSync(path.join(process.cwd(), "public", src));
}
