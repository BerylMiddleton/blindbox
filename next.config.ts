import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Enable static export for GitHub Pages
  output: "export",
  // Generate index.html for each route to work on static hosting (GitHub Pages)
  trailingSlash: true,
  // Disable image optimization for static export
  images: { unoptimized: true },
  // Respect basePath/assetPrefix from env (set by CI for GitHub Pages)
  ...(process.env.NEXT_PUBLIC_BASE_PATH
    ? { basePath: process.env.NEXT_PUBLIC_BASE_PATH }
    : {}),
  ...(process.env.NEXT_PUBLIC_BASE_PATH
    ? { assetPrefix: process.env.NEXT_PUBLIC_BASE_PATH }
    : {}),
  // Avoid failing builds due to lint issues in CI
  eslint: { ignoreDuringBuilds: true },
  experimental: {
    turbo: {
      rules: {
        "*.svg": {
          loaders: ["@svgr/webpack"],
          as: "*.js",
        },
      },
    },
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
    }
    return config;
  },
};

export default nextConfig;
