// Contact form logic, kept free of Next.js so it runs under `node --test`.
// The browser form imports this file too: no node: imports here, or the browser downloads a copy of them.

import { isLang, type Lang } from './lang.ts';

export type ContactData = { name: string; email: string; message: string };
export type FieldErrors = Partial<Record<keyof ContactData, string>>;
export type ContactState = {
  status: 'idle' | 'success' | 'error';
  message: string;
  errors: FieldErrors;
  values: ContactData;
};

export const initialContactState: ContactState = {
  status: 'idle',
  message: '',
  errors: {},
  values: { name: '', email: '', message: '' },
};

// Every message the form shows, in both languages.
export const contactText = {
  en: {
    nameMissing: 'Please tell me your name.',
    nameLong: 'Please keep your name on one line, under 100 characters.',
    emailInvalid: 'Please enter an email address I can reply to.',
    messageShort: 'Please write at least 10 characters.',
    messageLong: 'Please keep your message under 5000 characters.',
    sent: 'Thank you. Your message is on its way, and I’ll reply by email.',
    textOnly: 'Please send text only.',
    tooMany: 'Too many messages in a short time. Please try again in a few minutes.',
    checkFields: 'Please check the fields marked below.',
    notSetUp: 'The form is not set up yet. Please try again later.',
    failed: 'Your message could not be sent. Please try again in a few minutes.',
    notHuman: 'Please complete the check above the button, then send again.',
  },
  fr: {
    nameMissing: 'Merci d’indiquer votre nom.',
    nameLong: 'Merci d’écrire votre nom sur une seule ligne, en moins de 100 caractères.',
    emailInvalid: 'Merci d’indiquer une adresse e-mail à laquelle je puisse vous répondre.',
    messageShort: 'Merci d’écrire au moins 10 caractères.',
    messageLong: 'Merci de limiter votre message à 5\u00a0000 caractères.',
    sent: 'Merci. Votre message est en route, je vous répondrai par e-mail.',
    textOnly: 'Merci d’envoyer uniquement du texte.',
    tooMany: 'Trop de messages en peu de temps. Merci de réessayer dans quelques minutes.',
    checkFields: 'Merci de vérifier les champs signalés ci-dessous.',
    notSetUp: 'Le formulaire n’est pas encore prêt. Merci de réessayer plus tard.',
    failed: 'Votre message n’a pas pu être envoyé. Merci de réessayer dans quelques minutes.',
    notHuman: 'Merci de valider la vérification au-dessus du bouton, puis de renvoyer.',
  },
} satisfies Record<Lang, Record<string, string>>;

// The page sends its language in a hidden field; anything but "fr" gets English.
export function formLang(form: unknown): Lang {
  const value = form instanceof FormData ? form.get('lang') : null;
  return isLang(value) ? value : 'en';
}

const LINE_BREAK = /[\r\n]/;
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function readContactForm(form: FormData): (ContactData & { website: string; 'cf-turnstile-response': string }) | null {
  if (!(form instanceof FormData)) return null;
  // cf-turnstile-response: the token Cloudflare's widget adds to the form.
  const out = { name: '', email: '', message: '', website: '', 'cf-turnstile-response': '' };
  for (const key of Object.keys(out) as (keyof typeof out)[]) {
    const value = form.get(key);
    if (value === null) continue;
    if (typeof value !== 'string') return null;
    out[key] = value.trim();
  }
  return out;
}

export function validateContact(
  input: ContactData,
  lang: Lang = 'en',
): { ok: true; data: ContactData } | { ok: false; errors: FieldErrors } {
  const t = contactText[lang];
  const errors: FieldErrors = {};
  const { name, email, message } = input;

  if (!name) errors.name = t.nameMissing;
  else if (name.length > 100 || LINE_BREAK.test(name)) errors.name = t.nameLong;

  if (email.length > 254 || !EMAIL_SHAPE.test(email)) errors.email = t.emailInvalid;

  if (message.length < 10) errors.message = t.messageShort;
  else if (message.length > 5000) errors.message = t.messageLong;

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data: { name, email, message } };
}

// The fallback when Upstash is not set up or does not answer (see sharedAllow): memory lives in one server copy, so the limit is per copy.
export function createRateLimiter({ limit, windowMs, maxKeys = 5000 }: { limit: number; windowMs: number; maxKeys?: number }) {
  const hits = new Map<string, number[]>();
  return function allow(key: string, now = Date.now()): boolean {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    hits.delete(key);
    if (hits.size >= maxKeys) hits.delete(hits.keys().next().value as string);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return false;
    }
    recent.push(now);
    hits.set(key, recent);
    return true;
  };
}

export type MailConfig = { apiKey: string; to: string; from: string };

export function mailConfigFromEnv(env: Record<string, string | undefined>): MailConfig | null {
  const apiKey = env.RESEND_API_KEY?.trim();
  const to = env.CONTACT_TO_EMAIL?.trim();
  if (!apiKey || !to) return null;
  return { apiKey, to, from: env.CONTACT_FROM_EMAIL?.trim() || 'Portfolio <onboarding@resend.dev>' };
}

export async function sendContactEmail(data: ContactData, config: MailConfig, fetchImpl: typeof fetch = fetch): Promise<boolean> {
  try {
    const res = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: config.from,
        to: [config.to],
        reply_to: data.email,
        subject: `Portfolio message from ${data.name}`,
        text: `Name: ${data.name}\nEmail: ${data.email}\n\n${data.message}`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error('contact form: Resend answered', res.status);
    return res.ok;
  } catch (error) {
    // The name only: the message of a header error can quote the API key.
    console.error('contact form: could not reach Resend', error instanceof Error ? error.name : 'unknown error');
    return false;
  }
}

// x-real-ip first: Vercel sets it to the visitor's address itself, so a visitor cannot fake it.
export function clientIp(headers: Headers): string {
  return headers.get('x-real-ip')?.trim() || headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}

export type RedisConfig = { url: string; token: string };

// Upstash Redis (free plan). Its Vercel integration names the variables KV_REST_API_*; the Upstash console names them UPSTASH_REDIS_REST_*.
export function redisConfigFromEnv(env: Record<string, string | undefined>): RedisConfig | null {
  const url = (env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL)?.trim();
  const token = (env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN)?.trim();
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

// One counter per visitor per window, shared by every server copy. The key is a hash: no IP address is stored.
// Returns null when Redis cannot answer, so the caller falls back to the in-memory limiter and the form keeps working.
export async function sharedAllow(
  config: RedisConfig,
  ip: string,
  { limit, windowMs }: { limit: number; windowMs: number },
  fetchImpl: typeof fetch = fetch,
): Promise<boolean | null> {
  try {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip));
    const key = `contact:${Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')}`;
    const res = await fetchImpl(`${config.url}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.token}`, 'Content-Type': 'application/json' },
      // SET NX starts the window with its expiry only for the first message; INCR keeps that expiry.
      body: JSON.stringify([['SET', key, '0', 'PX', String(windowMs), 'NX'], ['INCR', key]]),
      signal: AbortSignal.timeout(3_000),
    });
    if (!res.ok) return null;
    const count = (await res.json())?.[1]?.result;
    return typeof count === 'number' ? count <= limit : null;
  } catch {
    return null;
  }
}

// Cloudflare Turnstile (free). On only when both keys are set; without them the form works as before.
export function turnstileSecretFromEnv(env: Record<string, string | undefined>): string | null {
  const secret = env.TURNSTILE_SECRET_KEY?.trim();
  return secret && env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ? secret : null;
}

export async function verifyTurnstile(secret: string, token: string, ip: string, fetchImpl: typeof fetch = fetch): Promise<boolean> {
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip !== 'unknown') body.set('remoteip', ip);
    const res = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(5_000),
    });
    return res.ok && (await res.json())?.success === true;
  } catch {
    return false;
  }
}
