
import { ArrowUpRight } from "lucide-react";

const capabilities = [
  {
    number: "01",
    title: "Aerial Monitoring",
    description:
      "Observe crop conditions and agricultural landscapes from a new perspective.",
  },
  {
    number: "02",
    title: "Precision Spraying",
    description:
      "Support targeted agricultural applications through aerial technology.",
  },
  {
    number: "03",
    title: "Field Intelligence",
    description:
      "Transform aerial observations into actionable agricultural insights.",
  },
];

export default function DronesContent() {
  return (
    <div className="adc-drones-capabilities">
      {capabilities.map((item) => (
        <article
          key={item.number}
          className="adc-drones-capability"
        >
          <div className="adc-drones-capability-top">
            <span>{item.number}</span>

            <ArrowUpRight
              size={24}
              strokeWidth={1.3}
              aria-hidden="true"
            />
          </div>

          <h3>{item.title}</h3>

          <p>{item.description}</p>
        </article>
      ))}
    </div>
  );
}
