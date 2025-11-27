/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  // Allow Saleor Dashboard to embed this app
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'self' https://*.fashiondevil.de http://localhost:*",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
