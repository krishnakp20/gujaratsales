const API_URL = process.env.API_URL || "http://127.0.0.1:8200";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Browser calls to /api/* go to the FastAPI backend (same as nginx in production).
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
  // Let browsers keep the site's own pictures for a week (they rarely change).
  async headers() {
    const week = [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }];
    return [
      { source: "/home/:file*", headers: week },
      { source: "/:file(logo\\.png|logo\\.svg|marble-dark\\.webp|marble-dark-sm\\.webp|logo\\.webp|marble-light\\.webp)", headers: week },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "storage.googleapis.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
};

export default nextConfig;
