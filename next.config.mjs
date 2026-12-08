
/** @type {import('next').NextConfig} */

const backendUrl =
  process.env.NODE_ENV === 'development'
    ? 'http://localhost:8080'
    : 'https://spice-route-backend.onrender.com';

const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
