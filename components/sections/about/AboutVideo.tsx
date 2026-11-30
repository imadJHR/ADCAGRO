"use client";

import { useState } from "react";
import ResponsiveVideoPoster from "@/components/media/ResponsiveVideoPoster";

interface AboutVideoProps {
  src: string;
}

export default function AboutVideo({ src }: AboutVideoProps) {
  const [posterVisible, setPosterVisible] = useState(true);

  return (
    <div className="adc-about-visual" aria-hidden="true">
      <video
        className="adc-about-video"
        data-src={src}
        muted
        playsInline
        preload="none"
        autoPlay={false}
        controls={false}
        disablePictureInPicture
        onSeeked={(event) => {
          if (!posterVisible || event.currentTarget.readyState < 2) return;
          requestAnimationFrame(() => setPosterVisible(false));
        }}
      />
      <ResponsiveVideoPoster
        scene="about"
        className="adc-video-poster adc-about-poster"
        sizes="100vw"
        hidden={!posterVisible}
      />
      <div className="adc-about-overlay" />
    </div>
  );
}
