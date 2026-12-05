import type { CorporateMediaSlot } from "@/lib/content/about";

export default function MediaPlate({ slot }: { slot: CorporateMediaSlot }) {
  return (
    <div className="adc-corp-plate" data-tone={slot.tone} aria-hidden="true">
      <span className="adc-corp-plate-grid" />
    </div>
  );
}
