import type { NextConfig } from 'next';
import { resolve } from 'node:path';

const nextConfig: NextConfig = {
  outputFileTracingRoot: resolve(process.cwd(), '..'),
  async redirects() {
    return [
      { source: '/docs/migration', destination: '/docs#migration', permanent: true },
      { source: '/docs/theming/accessibility', destination: '/docs/accessibility/principles', permanent: true },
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
