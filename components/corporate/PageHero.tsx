import { editorialLabel } from "@/lib/content/editorial-label";
import type { AboutContent } from "@/lib/content/about";
import MediaSurface from "./MediaSurface";
import { resolveCorporateMedia } from "./media";

interface PageHeroProps {
  content: AboutContent["hero"];
}

/*
 * Immersive photographic hero: editorial masthead, full-bleed image slot and a
 * single display headline over a controlled scrim. The slot renders the
 * commissioned photograph, or its plate until the asset is delivered.
 */
export default function PageHero({ content }: PageHeroProps) {
  const media = resolveCorporateMedia(content.figure);

  return (
    <section className="adc-corp-hero" aria-labelledby="adc-corp-hero-title">
      <div className="adc-corp-container">
        <div className="adc-corp-hero-top">
          <span>{editorialLabel(content.chapter)}</span>
          <strong>{content.meta[0]}</strong>
          <span>{content.meta[1]}</span>
        </div>
      </div>

      <div
        className="adc-corp-hero-media"
        data-corp-media
        data-media={media ? "image" : "plate"}
      >
        <MediaSurface slot={content.figure} sizes="100vw" preload />

        <div className="adc-corp-hero-copy">
          <p className="adc-corp-hero-kicker">{content.kicker}</p>

          <h1 id="adc-corp-hero-title" className="adc-corp-hero-title">
            {content.titleLines.map((line) => (
              <span key={line} className="adc-corp-hero-line">
                <span>{line}</span>
              </span>
            ))}
          </h1>

          <p className="adc-corp-hero-standfirst">{content.standfirst}</p>
        </div>
      </div>

      <div className="adc-corp-container">
        <div className="adc-corp-hero-caption">
          <span>{editorialLabel(media?.caption[0] ?? content.figure.caption[0])}</span>
          <span>{editorialLabel(media?.caption[1] ?? content.figure.caption[1])}</span>
        </div>
      </div>
    </section>
  );
}
