import type { NextConfig } from "next";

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
        headers: [{ key: "Link", value: "</images/hero/first-frame.webp>; rel=preload; as=image; fetchpriority=high" }],
      },
      {
        source: "/en",
        headers: [{ key: "Link", value: "</images/hero/first-frame.webp>; rel=preload; as=image; fetchpriority=high" }],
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
