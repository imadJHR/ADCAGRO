import { ArrowUpRight } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { aboutContent, anchorHref } from "@/lib/content/about";
import { activityFromAnchor, corporatePath } from "@/lib/content/corporate-routes";
import CorporateHeader from "./CorporateHeader";
import CorporateFooter from "./CorporateFooter";
import CorporateMotion from "./CorporateMotion";
import PageHero from "./PageHero";
import SectionHeader from "./SectionHeader";
import EditorialFigure from "./EditorialFigure";
import MediaSurface from "./MediaSurface";
import "./corporate.css";

/*
 * /about and /en/about — corporate editorial page (phase C1).
 * Server component: only the header menu and the motion island hydrate.
 */
export default function AboutPage({ locale }: { locale: Locale }) {
  const content = aboutContent[locale];
  const contactHref = anchorHref(locale, "#contact");

  return (
    <div id="adc-corp-top" className="adc-corp-page">
      <a className="adc-corp-skip" href="#adc-corp-main">
        {content.skip}
      </a>

      <CorporateHeader locale={locale} />

      <main id="adc-corp-main">
        <PageHero content={content.hero} />

        {/* 02 — Presentation */}
        <section id="presentation" className="adc-corp-section" aria-labelledby="adc-corp-presentation-title">
          <div className="adc-corp-container adc-corp-present">
            <div className="adc-corp-present-head" data-corp-reveal>
              <p className="adc-corp-label">{content.presentation.chapter}</p>
              <p className="adc-corp-kicker">{content.presentation.kicker}</p>
            </div>

            <h2 id="adc-corp-presentation-title" className="adc-corp-title adc-corp-present-title" data-corp-reveal>
              {content.presentation.titleLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h2>

            <div className="adc-corp-present-copy" data-corp-reveal>
              {content.presentation.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>

            <div className="adc-corp-present-aside">
              <ul className="adc-corp-triad" data-corp-reveal>
                {content.presentation.triad.map((item) => (
                  <li key={item.index}>
                    <span>{item.index}</span>
                    <p>{item.label}</p>
                  </li>
                ))}
              </ul>

              <nav className="adc-corp-contents" aria-labelledby="adc-corp-contents-label" data-corp-reveal>
                <p id="adc-corp-contents-label" className="adc-corp-label">
                  {content.contents.label}
                </p>
                <ol>
                  {content.contents.links.map((link) => (
                    <li key={link.id}>
                      <a href={`#${link.id}`}>
                        <span>{link.index}</span>
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>

            <EditorialFigure
              className="adc-corp-present-figure"
              slot={content.presentation.figure}
              sizes="(max-width: 1023px) 100vw, 58vw"
            />
          </div>
        </section>

        {/* 03 — Mission & vision */}
        <section id="mission" className="adc-corp-section adc-corp-mission" aria-labelledby="adc-corp-mission-title">
          <div className="adc-corp-container">
            <div data-corp-reveal>
              <SectionHeader
                id="adc-corp-mission-title"
                chapter={content.mission.chapter}
                kicker={content.mission.kicker}
                title={content.mission.title}
              />
            </div>

            <div className="adc-corp-mission-grid">
              <div className="adc-corp-mission-block" data-corp-reveal>
                <p className="adc-corp-label">{content.mission.missionLabel}</p>
                <p className="adc-corp-mission-statement">{content.mission.mission}</p>
              </div>

              <div className="adc-corp-mission-block" data-corp-reveal>
                <p className="adc-corp-label">{content.mission.visionLabel}</p>
                <p className="adc-corp-vision-statement">{content.mission.vision}</p>
              </div>
            </div>

            <p className="adc-corp-quote" data-corp-reveal>
              {content.mission.quote}
            </p>
          </div>
        </section>

        {/* 04 — Expertise */}
        <section id="expertise" className="adc-corp-section" aria-labelledby="adc-corp-expertise-title">
          <div className="adc-corp-container">
            <div data-corp-reveal>
              <SectionHeader
                id="adc-corp-expertise-title"
                chapter={content.expertise.chapter}
                kicker={content.expertise.kicker}
                title={content.expertise.title}
                lead={content.expertise.lead}
              />
            </div>

            <div className="adc-corp-exp">
              <EditorialFigure
                className="adc-corp-exp-figure"
                slot={content.expertise.figure}
                sizes="(max-width: 1023px) 100vw, 34vw"
              />

              <ol className="adc-corp-exp-list">
                {content.expertise.items.map((item) => (
                  <li key={item.title} className="adc-corp-exp-item" data-corp-reveal>
                    <a className="adc-corp-exp-link" href={activityFromAnchor(locale, item.href)}>
                      <span className="adc-corp-exp-number">{item.index}</span>

                      <div className="adc-corp-exp-body">
                        <h3 className="adc-corp-exp-title">{item.title}</h3>
                        <ul className="adc-corp-exp-capabilities">
                          {item.capabilities.map((capability) => (
                            <li key={capability}>{capability}</li>
                          ))}
                        </ul>
                      </div>

                      <span className="adc-corp-exp-arrow" aria-hidden="true">
                        <ArrowUpRight size={22} strokeWidth={1.4} />
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* 05 — Technology & innovation */}
        <section id="technology" className="adc-corp-section" aria-labelledby="adc-corp-technology-title">
          <div className="adc-corp-container">
            <div data-corp-reveal>
              <SectionHeader
                id="adc-corp-technology-title"
                chapter={content.technology.chapter}
                kicker={content.technology.kicker}
                title={content.technology.title}
              />
            </div>

            <div className="adc-corp-tech">
              <p className="adc-corp-tech-lead" data-corp-reveal>
                {content.technology.lead}
              </p>

              <div className="adc-corp-tech-groups">
                {content.technology.groups.map((group) => (
                  <section key={group.index} aria-label={group.label} className="adc-corp-tech-group" data-corp-reveal>
                    <header>
                      <h3>{group.label}</h3>
                      <span>{group.index}</span>
                    </header>

                    <ol>
                      {group.items.map((item) => (
                        <li key={item.title} className="adc-corp-tech-item">
                          <span>{item.index}</span>
                          <div>
                            <h4>{item.title}</h4>
                            <p>{item.description}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </section>
                ))}
              </div>
            </div>

            <EditorialFigure
              className="adc-corp-tech-figure"
              slot={content.technology.figure}
              sizes="(max-width: 1023px) 100vw, 92vw"
            />
          </div>
        </section>

        {/* 06 — Values & commitments */}
        <section id="values" className="adc-corp-section adc-corp-values" aria-labelledby="adc-corp-values-title">
          <div className="adc-corp-container">
            <div data-corp-reveal>
              <SectionHeader
                id="adc-corp-values-title"
                chapter={content.values.chapter}
                kicker={content.values.kicker}
                title={content.values.title}
              />
            </div>

            <div className="adc-corp-values-grid">
              {content.values.items.map((value) => (
                <article key={value.title} className="adc-corp-value" data-corp-reveal>
                  <span>{value.index}</span>
                  <h3>{value.title}</h3>
                  <p>{value.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 07 — International ambition */}
        <section id="international" className="adc-corp-section" aria-labelledby="adc-corp-international-title">
          <div className="adc-corp-container">
            <div data-corp-reveal>
              <SectionHeader
                id="adc-corp-international-title"
                chapter={content.international.chapter}
                kicker={content.international.kicker}
                title={content.international.title}
                lead={content.international.statement}
              />
            </div>

            <div className="adc-corp-intl">
              <EditorialFigure
                className="adc-corp-intl-figure"
                slot={content.international.figure}
                sizes="(max-width: 1023px) 100vw, 95vw"
              />

              <ol className="adc-corp-steps">
                {content.international.steps.map((step) => (
                  <li key={step.title} className="adc-corp-step" data-corp-reveal>
                    <span>{step.index}</span>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* 08 — Partnership */}
        <section id="partnership" className="adc-corp-partner" aria-labelledby="adc-corp-partnership-title">
          <div className="adc-corp-partner-panel">
            <div data-corp-reveal>
              <p className="adc-corp-label">{content.partnership.chapter}</p>
              <p className="adc-corp-kicker">{content.partnership.kicker}</p>
            </div>

            <h2 id="adc-corp-partnership-title" className="adc-corp-partner-title" data-corp-reveal>
              {content.partnership.title}
            </h2>

            <p className="adc-corp-partner-text" data-corp-reveal>
              {content.partnership.text}
            </p>

            <div className="adc-corp-actions" data-corp-reveal>
              <a className="adc-corp-button" href={contactHref}>
                {content.partnership.primary.label}
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <a className="adc-corp-button-secondary" href={corporatePath(locale, "/activities")}>
                {content.partnership.secondary.label}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="adc-corp-partner-figure" data-corp-media aria-hidden={content.partnership.figure.decorative ? "true" : undefined}>
            <MediaSurface slot={content.partnership.figure} sizes="(max-width: 1023px) 100vw, 45vw" />
          </div>
        </section>
      </main>

      <CorporateFooter locale={locale} />
      <CorporateMotion />
    </div>
  );
}
