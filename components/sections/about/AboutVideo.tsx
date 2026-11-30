interface AboutVideoProps {
  src: string;
  poster: string;
}

export default function AboutVideo({ src, poster }: AboutVideoProps) {
  return (
    <div className="adc-about-visual" aria-hidden="true">
      <video
        className="adc-about-video"
        data-src={src}
        poster={poster}
        muted
        playsInline
        preload="none"
        autoPlay={false}
        controls={false}
        disablePictureInPicture
      />
      <div className="adc-about-overlay" />
    </div>
  );
}
