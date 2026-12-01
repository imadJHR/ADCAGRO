import type { CSSProperties } from "react";
import type { CorporateMediaSlot } from "@/lib/content/about";
import MediaSurface from "./MediaSurface";
import { corporateAssetExists } from "./media";

interface EditorialFigureProps {
  slot: CorporateMediaSlot;
  className?: string;
  sizes?: string;
  preload?: boolean;
}

/*
 * Right-angled editorial figure with a two-part caption. The media box owns
 * the target aspect ratio of the commissioned photograph.
 */
export default function EditorialFigure({
  slot,
  className = "",
  sizes = "(max-width: 1023px) 100vw, 60vw",
  preload = false,
}: EditorialFigureProps) {
  return (
    <figure className={`adc-corp-figure ${className}`.trim()}>
      <div
        className="adc-corp-media"
        data-corp-media
        data-media={corporateAssetExists(slot.src) ? "image" : "plate"}
        style={{ "--media-ratio": slot.ratio } as CSSProperties}
      >
        <MediaSurface slot={slot} sizes={sizes} preload={preload} />
      </div>
      <figcaption className="adc-corp-figure-caption">
        <span>{slot.caption[0]}</span>
        <span>{slot.caption[1]}</span>
      </figcaption>
    </figure>
  );
}
