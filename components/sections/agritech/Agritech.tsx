
import AgritechContent from "./AgritechContent";
import AgritechVideo from "./AgritechVideo";

export default function Agritech() {
  return (
    <section
      id="agritech"
      className="adc-agritech"
    >
      <div className="adc-container adc-agritech-inner">

        {/* Chapter identification */}

        <div className="adc-agritech-top">
          <span className="adc-agritech-eyebrow">
            05 — Agritech & Filahi
          </span>

          <div
            className="adc-agritech-chapter"
            aria-hidden="true"
          >
            <span>05</span>
            <span className="adc-agritech-chapter-line" />
            <span>09</span>
          </div>
        </div>

        {/* Asymmetric editorial composition */}

        <div className="adc-agritech-grid">

          <div className="adc-agritech-copy">

            <div className="adc-agritech-heading">
              <h2 className="adc-agritech-title">
                Intelligence
                <br />
                rooted in
                <span>nature.</span>
              </h2>

              <p className="adc-agritech-description">
                Connecting agricultural expertise with
                digital technology to better understand
                the land and support informed decisions.
              </p>
            </div>

            <AgritechContent />

          </div>

          <AgritechVideo
            src="/videos/agritech/agritech-scrub.mp4"
            poster="/images/agritech/first-frame.png"
          />

        </div>

        {/* Editorial footer */}

        <div className="adc-agritech-footer">
          <span>Nature. Technology. Intelligence.</span>
          <span>ADC / Digital Agriculture</span>
        </div>

      </div>
    </section>
  );
}
