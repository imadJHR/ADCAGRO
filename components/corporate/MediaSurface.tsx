import Image from "next/image";
import type { CorporateMediaSlot } from "@/lib/content/about";
import { corporateAssetExists } from "./media";
import MediaPlate from "./MediaPlate";

interface MediaSurfaceProps {
  slot: CorporateMediaSlot;
  sizes: string;
  preload?: boolean;
  className?: string;
}

/*
 * Renders the commissioned photograph when it exists, otherwise the designed
 * plate for that slot. Server component: the check runs at build time.
 */
export default function MediaSurface({ slot, sizes, preload = false, className }: MediaSurfaceProps) {
  if (!corporateAssetExists(slot.src)) {
    return <MediaPlate slot={slot} />;
  }

  return (
    <Image
      src={slot.src}
      alt={slot.alt}
      fill
      sizes={sizes}
      preload={preload}
      aria-hidden={slot.decorative ? "true" : undefined}
      className={className}
    />
  );
}
