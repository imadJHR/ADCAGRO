/* eslint-disable @next/next/no-img-element -- A hand-written srcset gives exact
   mobile/desktop variants without a runtime optimizer or a second poster fetch. */

interface ResponsiveVideoPosterProps {
  scene: "hero" | "about";
  className: string;
  sizes: string;
  priority?: boolean;
  hidden?: boolean;
}

const WIDTHS = [960, 1440, 1920, 2560] as const;

export default function ResponsiveVideoPoster({
  scene,
  className,
  sizes,
  priority = false,
  hidden = false,
}: ResponsiveVideoPosterProps) {
  const base = `/images/${scene}/first-frame`;
  const srcSet = WIDTHS.map((width) => `${base}-${width}.webp ${width}w`).join(", ");

  return (
    <img
      className={className}
      data-hidden={hidden ? "true" : "false"}
      src={`${base}-960.webp`}
      srcSet={srcSet}
      sizes={sizes}
      width={2816}
      height={1584}
      alt=""
      aria-hidden="true"
      draggable={false}
      decoding="async"
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "low"}
    />
  );
}
