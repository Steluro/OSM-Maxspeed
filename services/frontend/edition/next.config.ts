import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  output: "standalone",
  // Served behind the nginx reverse proxy at the /edition subpath.
  basePath: "/edition",
};

export default nextConfig;