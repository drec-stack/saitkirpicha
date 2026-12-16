import type { NextConfig } from "next";

const isExport = process.env.BUILD_EXPORT === "1";

const nextConfig: NextConfig = isExport
  ? {
      output: "export",
      trailingSlash: true,
      basePath: "/saitkirpicha",
      images: { unoptimized: true },
    }
  : {};

export default nextConfig;
