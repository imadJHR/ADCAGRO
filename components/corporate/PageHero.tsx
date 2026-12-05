import { editorialLabel } from "@/lib/content/editorial-label";
import type { AboutContent } from "@/lib/content/about";
import MediaSurface from "./MediaSurface";
import { resolveCorporateMedia } from "./media";

interface PageHeroProps {
  content: AboutContent["hero"];
  locale: "ar" | "en";
  layout?: "feature" | "panorama";
}

export default function PageHero({ content, locale, layout = "feature" }: PageHeroProps) {
  const media = resolveCorporateMedia(content.figure);

  return (
    <section className="adc-corp-hero adc-corp-container" data-layout={layout} aria-labelledby="adc-corp-hero-title">
      <div className="adc-corp-hero-grid">
        <div className="adc-corp-hero-copy">
          <p className="adc-corp-hero-kicker">{editorialLabel(content.chapter)}</p>
          <h1 id="adc-corp-hero-title" className="adc-corp-hero-title">
            {content.titleLines.map((line) => <span key={line}>{line}</span>)}
          </h1>
          <p className="adc-corp-hero-standfirst">{content.standfirst}</p>
        </div>
        <figure className="adc-corp-hero-figure">
          <div className="adc-corp-hero-media" data-media={media ? "image" : "plate"}>
            <MediaSurface slot={content.figure} sizes={layout === "panorama" ? "(max-width: 1760px) 90vw, 1600px" : "(max-width: 899px) 90vw, (max-width: 1760px) 52vw, 920px"} preload />
          </div>
          {media && content.figure.generated && <figcaption className="adc-corp-hero-caption">
            {locale === "ar" ? "صور توضيحية مولّدة بالذكاء الاصطناعي" : "AI-generated illustrative imagery"}
          </figcaption>}
        </figure>
      </div>
    </section>
  );
}
