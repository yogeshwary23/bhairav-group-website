import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // The Process page is retired from the site; send old links home.
  async redirects() {
    return [{ source: "/process", destination: "/", permanent: false }];
  },
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [72],
    deviceSizes: [640, 828, 1080, 1440, 1920],
    imageSizes: [256, 384],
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
