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
    const isDev = process.env.NODE_ENV !== 'production';
    const cspDirectives = [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://www.google.com https://www.gstatic.com https://www.recaptcha.net https://dapi.kakao.com https://t1.daumcdn.net https://*.daumcdn.net https://cdn.jsdelivr.net`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net https://fastly.jsdelivr.net",
      "font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net https://fastly.jsdelivr.net",
      "img-src 'self' data: blob: https:",
      "media-src 'self' blob: https://res.cloudinary.com",
      "connect-src 'self' https://res.cloudinary.com https://www.google.com https://www.gstatic.com https://www.recaptcha.net https://*.kakao.com https://*.daumcdn.net",
      "frame-src 'self' https://www.google.com https://maps.google.com https://www.recaptcha.net https://recaptcha.google.com https://dart.fss.or.kr https://www.youtube.com https://youtube.com https://www.youtube-nocookie.com https://player.vimeo.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
    ].join('; ');

    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
          { key: 'Content-Security-Policy', value: cspDirectives },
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
