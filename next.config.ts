import type { NextConfig } from "next";

const heroPosterPreload = [
  "</images/hero/first-frame-960.webp>; rel=preload; as=image; fetchpriority=high",
  'imagesrcset="/images/hero/first-frame-960.webp 960w, /images/hero/first-frame-1440.webp 1440w, /images/hero/first-frame-1920.webp 1920w, /images/hero/first-frame-2560.webp 2560w"',
  'imagesizes="(min-width: 1024px) 72vw, 100vw"',
].join("; ");

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    const cache = [
      {
        source: "/videos/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }],
      },
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }],
      },
      {
        source: "/",
        headers: [{ key: "Link", value: `${heroPosterPreload}, </fonts/noto-sans-arabic-site.woff2>; rel=preload; as=font; type=font/woff2; crossorigin` }],
      },
      {
        source: "/en",
        headers: [{ key: "Link", value: heroPosterPreload }],
      },
    ];
    return cache;
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
