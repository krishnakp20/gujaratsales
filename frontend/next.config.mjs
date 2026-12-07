const API_URL = process.env.API_URL || "http://127.0.0.1:8200";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Browser calls to /api/* go to the FastAPI backend (same as nginx in production).
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "storage.googleapis.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
};

export default nextConfig;
