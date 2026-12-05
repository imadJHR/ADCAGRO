import { tr, type Locale } from "@/lib/i18n";

const capabilities = [
  {
    title: "Aerial Monitoring",
    description:
      "Observe crop conditions and agricultural landscapes from a new perspective.",
  },
  {
    title: "Precision Spraying",
    description:
      "Support targeted agricultural applications through aerial technology.",
  },
  {
    title: "Field Intelligence",
    description:
      "Transform aerial observations into actionable agricultural insights.",
  },
];

export default function DronesContent({ locale }: { locale: Locale }) {
  return (
    <ul className="adc-drones-capabilities">
      {capabilities.map((item) => (
        <li key={item.title} className="adc-drones-capability">
          <h3>{tr(locale, item.title)}</h3>
          <p>{tr(locale, item.description)}</p>
        </li>
      ))}
    </ul>
  );
}
