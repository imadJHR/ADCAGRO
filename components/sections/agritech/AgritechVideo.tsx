
interface AgritechVideoProps {
  src?: string;
  poster?: string;
}

export default function AgritechVideo({
  src,
  poster,
}: AgritechVideoProps) {
  return (
    <div className="adc-agritech-media">
      <div
        className="adc-agritech-visual"
        aria-hidden="true"
      >
        {src ? (
          <video
            className="adc-agritech-video"
            src={src}
            poster={poster}
            muted
            playsInline
            preload="metadata"
            autoPlay={false}
            controls={false}
            disablePictureInPicture
          />
        ) : (
          <div
            className="adc-agritech-placeholder"
            style={
              poster
                ? {
                    backgroundImage: `url("${poster}")`,
                  }
                : undefined
            }
          >
            {!poster && (
              <span>Connected Agriculture</span>
            )}
          </div>
        )}

        <div className="adc-agritech-overlay" />

        <div className="adc-agritech-visual-label">
          <span className="adc-agritech-status" />
          Agriculture meets intelligence.
        </div>
      </div>

      <div className="adc-agritech-media-caption">
        <span>ADC / FILAHI</span>
        <span>05.01 — Digital Agriculture</span>
      </div>
    </div>
  );
}
