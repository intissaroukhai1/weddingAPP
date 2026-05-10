import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "reclusive-daycare-unfailing.ngrok-free.dev",
  ],

  async rewrites() {
    return [
      {
        source: "/backend-api/:path*",
        destination: "http://localhost:5162/api/:path*",
      },
    ];
  },
};

export default nextConfig;