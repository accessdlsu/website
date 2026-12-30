import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

if (process.env.NODE_ENV === "development") {
  initOpenNextCloudflareForDev();
}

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
};

export default nextConfig;
