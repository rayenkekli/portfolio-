// The site's two languages. English lives at /, French at /fr.
export const langs = ['en', 'fr'] as const;
export type Lang = (typeof langs)[number];

export const isLang = (value: unknown): value is Lang => langs.includes(value as Lang);

export const homePath: Record<Lang, string> = { en: '/', fr: '/fr' };
