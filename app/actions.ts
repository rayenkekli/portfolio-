'use server';

import { headers } from 'next/headers';
import {
  clientIp,
  contactText,
  createRateLimiter,
  formLang,
  initialContactState,
  mailConfigFromEnv,
  readContactForm,
  redisConfigFromEnv,
  sendContactEmail,
  sharedAllow,
  turnstileSecretFromEnv,
  verifyTurnstile,
  validateContact,
  type ContactState,
} from '@/lib/contact';

// 5 messages per visitor per 10 minutes. Server Actions are public endpoints, so every check runs here.
const LIMIT = { limit: 5, windowMs: 10 * 60_000 };
const allow = createRateLimiter(LIMIT);

export async function sendMessage(_previous: ContactState, form: FormData): Promise<ContactState> {
  const lang = formLang(form);
  const t = contactText[lang];
  const input = readContactForm(form);
  if (!input) return { ...initialContactState, status: 'error', message: t.textOnly };

  const values = { name: input.name, email: input.email, message: input.message };
  // Bots fill the hidden field; they get the normal answer and nothing is sent.
  if (input.website) return { ...initialContactState, status: 'success', message: t.sent };

  const ip = clientIp(await headers());
  // Shared across server copies when Upstash is set up; in-memory otherwise, or when Redis does not answer.
  const redis = redisConfigFromEnv(process.env);
  const shared = redis ? await sharedAllow(redis, ip, LIMIT) : null;
  if (!(shared ?? allow(ip))) {
    return { status: 'error', message: t.tooMany, errors: {}, values };
  }

  const check = validateContact(values, lang);
  if (!check.ok) return { status: 'error', message: t.checkFields, errors: check.errors, values };

  const turnstileSecret = turnstileSecretFromEnv(process.env);
  if (turnstileSecret && !(await verifyTurnstile(turnstileSecret, input['cf-turnstile-response'], ip))) {
    return { status: 'error', message: t.notHuman, errors: {}, values };
  }

  const config = mailConfigFromEnv(process.env);
  if (!config) {
    console.error('contact form: RESEND_API_KEY or CONTACT_TO_EMAIL is not set');
    return { status: 'error', message: t.notSetUp, errors: {}, values };
  }

  if (!(await sendContactEmail(check.data, config))) {
    console.error('contact form: Resend did not accept the message');
    return { status: 'error', message: t.failed, errors: {}, values };
  }

  return { ...initialContactState, status: 'success', message: t.sent };
}
