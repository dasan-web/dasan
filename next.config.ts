import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  compress: true,
  productionBrowserSourceMaps: false,
  typescript: {
    ignoreBuildErrors: process.env.NEXT_SKIP_TYPECHECK === '1',
  },
  outputFileTracingExcludes: {
    '/*': [
      './public/**/*',
      './db/backups/**/*',
      './scripts/**/*',
      './temp_home/**/*',
    ],
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion', '@react-three/drei', 'three'],
    turbopackFileSystemCacheForBuild: true,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' },
        ],
      },
      {
        source: '/(.*\\.(?:png|jpg|jpeg|webp|avif|mp4|webm|svg|ico|woff2))',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
  allowedDevOrigins: [
    'procreate-elk-nibble.ngrok-free.dev',
    '*.ngrok-free.dev',
    'localhost:3000',
    'localhost:3001',
    'localhost',
    '127.0.0.1',
    '127.0.0.1:3000',
    '192.168.20.48',
    '192.168.20.48:3000',
    '192.168.20.48:3001',
    '192.168.20.17:3000',
    '192.168.20.17:3001',
    '192.168.20.17'
  ],
  async redirects() {
    return [
      {
        source: '/20260818.html',
        destination: '/',
        permanent: true,
      },
      {
        source: '/20260818.htm',
        destination: '/',
        permanent: true,
      },
      {
        source: '/2026-08-18.html',
        destination: '/',
        permanent: true,
      },
      {
        source: '/2026-08-18.htm',
        destination: '/',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
