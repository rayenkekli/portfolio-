import type { MetadataRoute } from 'next';
import { homePath, langs } from '@/lib/lang';
import { siteUrl } from '@/lib/site-url';

// One entry per language; each names the other as its translation.
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => (path === '/' ? siteUrl : `${siteUrl}${path}`);
  const languages = { en: url(homePath.en), fr: url(homePath.fr) };
  return langs.map((lang) => ({ url: url(homePath[lang]), alternates: { languages } }));
}
