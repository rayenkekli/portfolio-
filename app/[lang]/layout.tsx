import type { Metadata, Viewport } from 'next';
import { Hanken_Grotesk } from 'next/font/google';
import { site } from '@/content/site';
import { homePath, isLang, langs } from '@/lib/lang';
import { siteUrl } from '@/lib/site-url';
import '../globals.css';

// Variable font: every weight from one file, downloaded at build time and served from this site.
const sans = Hanken_Grotesk({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

// One static page per language: /en (served at /, see next.config.ts) and /fr. Any other code is a 404.
export const generateStaticParams = () => langs.map((lang) => ({ lang }));
export const dynamicParams = false;

type Params = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const s = site[lang];
  // One share image per language, made by .archive/og/make.mjs.
  const images = [{ url: `/og/${lang}.jpg`, width: 1200, height: 630, alt: s.shareImageAlt }];
  return {
    metadataBase: new URL(siteUrl),
    title: `${s.name} · ${s.role}`,
    description: s.sentence,
    // Tells Google each page is the other's translation; English is the default.
    alternates: { canonical: homePath[lang], languages: { en: homePath.en, fr: homePath.fr, 'x-default': homePath.en } },
    openGraph: { title: s.name, description: s.sentence, type: 'website', locale: lang === 'fr' ? 'fr_FR' : 'en_US', images },
    twitter: { card: 'summary_large_image', title: s.name, description: s.sentence, images },
  };
}

export const viewport: Viewport = { themeColor: '#0b0b0a', colorScheme: 'dark' };

export default async function RootLayout({ children, params }: Params & { children: React.ReactNode }) {
  const { lang } = await params;
  return (
    <html lang={lang} className={sans.variable}>
      <body>
        {children}
        {/* Vercel Web Analytics. Vercel serves this file itself, so it exists only on a Vercel deployment. */}
        {process.env.VERCEL ? <script defer src="/_vercel/insights/script.js" /> : null}
      </body>
    </html>
  );
}
