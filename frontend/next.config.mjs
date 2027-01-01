/** @type {import('next').NextConfig} */
const backendUrl = (
  process.env.BACKEND_URL || "https://aurelia-the-habit-tracer.onrender.com"
).replace(/\/$/, "");

const nextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
