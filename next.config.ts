import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["next-mdx-remote"],
  redirects: async () => [
    { source: "/projects", destination: "/work", permanent: false },
    // About is the landing page.
    { source: "/about", destination: "/", permanent: false },
  ],
};

export default nextConfig;
