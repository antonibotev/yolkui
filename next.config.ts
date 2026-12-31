import type { NextConfig } from "next";

// yolkui.com ships as plain files (scripts/build-static.mjs), and vercel.json does what the
// rewrites and headers below do. They serve `next dev` and the build for the browser tests.
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = staticExport ? { output: "export" } : {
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
        { source: "/docs.md", destination: "/md/docs.md" },
        { source: "/docs/:path*.md", destination: "/md/docs/:path*.md" },
        {
          source: "/docs/:path*",
          has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
          destination: "/md/docs/:path*.md",
        },
        {
          source: "/docs",
          has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
          destination: "/md/docs.md",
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
