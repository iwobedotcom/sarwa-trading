import type { NextConfig } from 'next';
import { securityHeaders } from './app/lib/security-headers';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders({
          isDev: process.env.NODE_ENV === 'development',
          feedUrl: process.env.NEXT_PUBLIC_MARKET_FEED_URL,
        }),
      },
    ];
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
