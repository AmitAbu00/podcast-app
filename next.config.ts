import type { NextConfig } from "next";

// A static site: Vercel serves the built files, and the app fetches public/data/*.json at runtime.
const nextConfig: NextConfig = {
  output: "export",
  reactStrictMode: true,
  trailingSlash: false,
  // The dev badge sits over the bottom of a phone screen; screenshots compare to the boards.
  devIndicators: false,
};

export default nextConfig;
