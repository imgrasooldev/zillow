import type { NextConfig } from "next";

/** Photos are shrunk in the browser (about 0.5 MB each) before upload; 30 of them fit in 40 MB. */
const UPLOAD_LIMIT = "40mb";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    serverActions: { bodySizeLimit: UPLOAD_LIMIT },
    proxyClientMaxBodySize: UPLOAD_LIMIT,
  },
};

export default nextConfig;
