import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Docker image uchun faqat kerakli fayllar yig'iladi.
  output: "standalone",
  poweredByHeader: false,
};

export default nextConfig;
