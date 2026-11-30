
interface FarmVideoProps {
  src?: string;
  poster?: string;
}

export default function FarmVideo({
  src,
  poster,
}: FarmVideoProps) {
  return (
    <div className="adc-farm-visual" aria-hidden="true">
      {src ? (
        <video
          className="adc-farm-video"
          data-src={src}
          poster={poster}
          muted
          playsInline
          preload="none"
          autoPlay={false}
          controls={false}
          disablePictureInPicture
        />
      ) : (
        <div
          className="adc-farm-placeholder"
          style={
            poster
              ? {
                  backgroundImage: `url("${poster}")`,
                }
              : undefined
          }
        >
          {!poster && (
            <span>Cinematic Farm Experience</span>
          )}
        </div>
      )}

      <div className="adc-farm-video-overlay" />

      <div className="adc-farm-video-caption">
        <span>01 — From the land</span>

        <span>ADC / Field Operations</span>
      </div>
    </div>
  );
}
