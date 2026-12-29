/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    // Car images are served from the WordPress backend. The API currently returns
    // http:// image URLs; protocol is omitted so both http and https are allowed.
    remotePatterns: [{ hostname: "arobasedesigns.in" }],
  },
  async rewrites() {
    return {
      beforeFiles: [
        // Clients that list Markdown first in Accept get the Markdown homepage.
        {
          source: "/",
          has: [{ type: "header", key: "accept", value: "\\s*text/markdown.*" }],
          destination: "/index.md",
        },
      ],
    };
  },
  async headers() {
    return [
      {
        source: "/",
        headers: [
          {
            key: "Link",
            value: '</llms.txt>; rel="describedby"; type="text/plain", </index.md>; rel="alternate"; type="text/markdown"',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
