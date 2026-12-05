import { tr, type Locale } from "@/lib/i18n";

const capabilities = [
  {
    title: "Connected Agriculture",
    description:
      "Connecting field observations and agricultural information.",
  },
  {
    title: "Digital Intelligence",
    description:
      "Transforming agricultural data into meaningful insights.",
  },
  {
    title: "Smarter Decisions",
    description:
      "Supporting informed decisions throughout the agricultural cycle.",
  },
];

export default function AgritechContent({ locale }: { locale: Locale }) {
  return (
    <ul className="adc-agritech-capabilities">
      {capabilities.map((item) => (
        <li key={item.title} className="adc-agritech-capability">
          <h3>{tr(locale, item.title)}</h3>
          <p>{tr(locale, item.description)}</p>
        </li>
      ))}
    </ul>
  );
}
