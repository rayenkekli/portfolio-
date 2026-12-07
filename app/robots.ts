import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site-url';

// Nothing is disallowed: search engines must be able to fetch the CV to see its noindex header (next.config.ts).
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${siteUrl}/sitemap.xml` };
}
