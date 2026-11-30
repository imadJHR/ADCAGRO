import { tr, type Locale } from "@/lib/i18n";
const stages = [
  {
    number: "01",
    title: "Land Preparation",
    description:
      "Preparing the land to establish the foundations of productive agriculture.",
  },
  {
    number: "02",
    title: "Water Management",
    description:
      "Managing irrigation and water resources to support efficient crop development.",
  },
  {
    number: "03",
    title: "Crop Management",
    description:
      "Combining agronomic expertise and field monitoring throughout the growing cycle.",
  },
  {
    number: "04",
    title: "Production",
    description:
      "Guiding agricultural production from cultivation to harvest.",
  },
];

export default function FarmContent({ locale }: { locale: Locale }) {
  return (
    <div className="adc-farm-stages">
      {stages.map((stage) => (
        <article
          key={stage.number}
          className="adc-farm-step"
        >
          <span className="adc-farm-step-number">
            {stage.number}
          </span>

          <div>
            <h3 className="adc-farm-step-title">
              {tr(locale, stage.title)}
            </h3>

            <p className="adc-farm-step-description">
              {tr(locale, stage.description)}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}
