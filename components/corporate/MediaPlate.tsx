import type { CorporateMediaSlot } from "@/lib/content/about";

/*
 * Art-directed plate shown while a photograph is not yet available. It carries
 * the slot code and target crop so the page can be reviewed as a photography
 * brief without borrowing any homepage image. Right angles only.
 */
export default function MediaPlate({ slot }: { slot: CorporateMediaSlot }) {
  return (
    <div className="adc-corp-plate" data-tone={slot.tone} aria-hidden="true">
      <span className="adc-corp-plate-grid" />
      <span className="adc-corp-plate-code">{slot.id}</span>
      <span className="adc-corp-plate-format">{slot.format}</span>
    </div>
  );
}
