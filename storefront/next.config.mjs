/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'shop.fashiondevil.de',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
