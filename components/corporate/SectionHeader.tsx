import { editorialLabel } from "@/lib/content/editorial-label";
interface SectionHeaderProps {
  id?: string;
  chapter: string;
  kicker?: string;
  title: string | [string, string];
  lead?: string;
  note?: string;
}

/*
 * Shared corporate section masthead: chapter label, kicker, display title and
 * an optional lead or right-hand note. Rendered as a server component.
 */
export default function SectionHeader({ id, chapter, kicker, title, lead, note }: SectionHeaderProps) {
  const lines = Array.isArray(title) ? title : [title];

  return (
    <header className="adc-corp-head">
      <div className="adc-corp-head-aside">
        <p className="adc-corp-label">{editorialLabel(chapter)}</p>
        {kicker ? <p className="adc-corp-kicker">{kicker}</p> : null}
      </div>

      <h2 id={id} className="adc-corp-title">
        {lines.map((line, index) => (
          <span key={`${line}-${index}`}>{line}</span>
        ))}
      </h2>

      <div className="adc-corp-head-meta">
        {lead ? <p className="adc-corp-lead">{lead}</p> : null}
        {note ? <span>{note}</span> : null}
      </div>
    </header>
  );
}
