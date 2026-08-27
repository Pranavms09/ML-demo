/** @type {import('next').NextConfig} */
const nextConfig = {
  // Proxy /api/* requests to the FastAPI backend on Render
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "https://flowerai-backend.onrender.com/:path*",
      },
    ];
  },
};

module.exports = nextConfig;
