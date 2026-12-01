import Image from "next/image";
import type { CorporateFigureData } from "@/lib/content/about";

interface EditorialFigureProps {
  figure: CorporateFigureData;
  className?: string;
  sizes?: string;
  preload?: boolean;
}

/*
 * Right-angled editorial figure with a two-part caption. The media wrapper is
 * marked for the shared scroll reveal (CorporateMotion); the image itself is
 * declared decorative when the photograph is illustrative only.
 */
export default function EditorialFigure({
  figure,
  className = "",
  sizes = "(max-width: 1023px) 100vw, 60vw",
  preload = false,
}: EditorialFigureProps) {
  return (
    <figure className={`adc-corp-figure ${className}`.trim()}>
      <div className="adc-corp-figure-media" data-corp-media>
        <Image
          src={figure.src}
          alt={figure.alt}
          fill
          sizes={sizes}
          preload={preload}
          aria-hidden={figure.decorative ? "true" : undefined}
        />
      </div>
      <figcaption className="adc-corp-figure-caption">
        <span>{figure.caption[0]}</span>
        <span>{figure.caption[1]}</span>
      </figcaption>
    </figure>
  );
}
