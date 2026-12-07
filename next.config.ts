import type { NextConfig } from 'next';
import { site } from './content/site';
import { securityHeaders } from './lib/csp';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // English keeps its address: / shows the /en page, and /en itself sends people back to /. French lives at /fr.
  async rewrites() {
    return [{ source: '/', destination: '/en' }];
  },
  async redirects() {
    return [{ source: '/en', destination: '/', permanent: false }];
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders({ dev: process.env.NODE_ENV !== 'production' }) },
      // The CVs carry a phone number and an email: anyone can download them, but search engines should not list them.
      ...Object.values(site).map((s) => ({ source: s.cv, headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] })),
    ];
  },
};

export default nextConfig;
