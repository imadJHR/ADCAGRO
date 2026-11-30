
import FarmContent from "./FarmContent";
import FarmVideo from "./FarmVideo";

export default function Farm() {
  return (
    <section
      id="farm-management"
      className="adc-farm"
    >
      <div className="adc-container adc-farm-inner">

        {/* Section identification */}

        <div className="adc-farm-top">
          <span className="adc-farm-eyebrow">
            03 — Farm Management & Production
          </span>

          <div
            className="adc-farm-chapter"
            aria-hidden="true"
          >
            <span>03</span>
            <span className="adc-farm-chapter-line" />
            <span>09</span>
          </div>
        </div>

        {/* Editorial heading */}

        <div className="adc-farm-heading">
          <h2 className="adc-farm-title">
            Growing with
            <span>purpose.</span>
          </h2>

          <p className="adc-farm-description">
            From land preparation to harvest, we
            combine agricultural expertise, resource
            management and technology to guide every
            stage of production.
          </p>
        </div>

        {/* Cinematic experience */}

        <FarmVideo
          src="/videos/farm/farm-scrub.mp4"
          poster="/images/farm/first-frame.png"
        />

        {/* Reserved slot for the cinematic video window */}

        <div
          className="adc-farm-visual-space"
          aria-hidden="true"
        />

        {/* Agricultural operations */}

        <FarmContent />

        {/* Editorial footer */}

        <div className="adc-farm-footer">
          <span>Rooted in nature.</span>

          <span>Driven by expertise.</span>
        </div>

      </div>
    </section>
  );
}
