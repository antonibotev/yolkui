import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The home page and every docs page also answer as Markdown, for AI coding agents: at
  // `/index.md` and `<page>.md`, or at the page itself when the request asks for text/markdown.
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/",
          has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
          destination: "/index.md",
        },
        { source: "/docs.md", destination: "/md/docs" },
        { source: "/docs/:path*.md", destination: "/md/docs/:path*" },
        {
          source: "/docs/:path*",
          has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
          destination: "/md/docs/:path*",
        },
        {
          source: "/docs",
          has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
          destination: "/md/docs",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  // The HTML and the Markdown share a URL, so caches keep one copy per Accept header.
  async headers() {
    return [
      { source: "/", headers: [{ key: "Vary", value: "Accept" }] },
      { source: "/docs", headers: [{ key: "Vary", value: "Accept" }] },
      { source: "/docs/:path*", headers: [{ key: "Vary", value: "Accept" }] },
    ];
  },
};

export default nextConfig;
