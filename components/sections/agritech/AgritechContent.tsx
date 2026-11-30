import { tr, type Locale } from "@/lib/i18n";
import { ArrowUpRight } from "lucide-react";

const capabilities = [
  {
    number: "01",
    title: "Connected Agriculture",
    description:
      "Connecting field observations and agricultural information.",
  },
  {
    number: "02",
    title: "Digital Intelligence",
    description:
      "Transforming agricultural data into meaningful insights.",
  },
  {
    number: "03",
    title: "Smarter Decisions",
    description:
      "Supporting informed decisions throughout the agricultural cycle.",
  },
];

export default function AgritechContent({ locale }: { locale: Locale }) {
  return (
    <div className="adc-agritech-capabilities">
      {capabilities.map((item) => (
        <article
          key={item.number}
          className="adc-agritech-capability"
        >
          <span className="adc-agritech-number">
            {item.number}
          </span>

          <div>
            <h3>{tr(locale, item.title)}</h3>
            <p>{tr(locale, item.description)}</p>
          </div>

          <ArrowUpRight
            size={22}
            strokeWidth={1.4}
            aria-hidden="true"
          />
        </article>
      ))}
    </div>
  );
}
