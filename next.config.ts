import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["sharp"],
  // Pages sit behind loading.tsx, so Next would stream <title>/<meta> into the
  // <body>, where Google ignores them. Matching every user agent makes Next
  // render metadata in <head> for all requests.
  htmlLimitedBots: /.*/,
  images: {
    deviceSizes: [480, 640, 750, 828, 1080, 1200],
    imageSizes: [64, 128, 256, 384],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "tbhhphyqqqcdftpptdmz.supabase.co",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
      {
        protocol: "https",
        hostname: "www.millenniumpost.in",
      },
    ],
  },

  async headers() {
    const csp = [
      "default-src 'self'",
      "script-src 'self' https://scripts.seorce.com https://www.googletagmanager.com 'unsafe-eval' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: https: blob:",
      "connect-src 'self' https: https://scripts.seorce.com https://www.google-analytics.com",
      "media-src 'self'",
      "frame-src 'self' https://www.youtube-nocookie.com https://www.youtube.com https://*.supabase.co",
      "object-src 'self'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
      "upgrade-insecure-requests",
    ].join("; ");

    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
        ],
      },
    ];
  },
};

export default withPayload(nextConfig);
