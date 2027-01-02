import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Read at build time to make the props tables. It never reaches the browser.
  serverExternalPackages: ["typescript"],
  // Where somebody lands who shortens the address of a component.
  async redirects() {
    return [{ source: "/components", destination: "/", permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/r/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Cache-Control", value: "public, max-age=60" },
        ],
      },
    ];
  },
};

export default nextConfig;
