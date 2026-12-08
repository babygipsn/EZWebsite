/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Pin the workspace root to this project (a stray lockfile in the home dir can confuse Next).
  outputFileTracingRoot: import.meta.dirname,
  // Allow the AI-generated site previews to be rendered in iframes from our own origin.
  async headers() {
    return [
      {
        source: "/api/preview/:path*",
        headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }],
      },
    ];
  },
};

export default nextConfig;
