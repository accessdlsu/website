import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

initOpenNextCloudflareForDev();

const nextConfig: NextConfig = {
  devIndicators: false,
  // Allow HMR/dev resources when the dev server is opened via this machine's network address.
  allowedDevOrigins: ['100.85.1.19'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        pathname: '/**',
      },
    ],
  },
  // Optimize bundle size and target modern browsers
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  // The design system is a sibling checkout (ACCESS/ui). Turbopack can bundle
  // it from source, which keeps the kit and the site on one implementation.
  turbopack: {
    root: "..",
    resolveAlias: {
      "@accessdlsu/ui": "../ui/src/index.ts",
    },
  },
};

export default nextConfig;
