'use client';

import Script from 'next/script';
import { useActionState, useEffect } from 'react';
import { sendMessage } from '@/app/actions';
import { ui } from '@/content/ui';
import { initialContactState } from '@/lib/contact';
import type { Lang } from '@/lib/lang';
import { Arrow } from './arrow';

// Cloudflare Turnstile (free anti-spam check). Shown only when its site key is set in Vercel.
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
declare global {
  interface Window {
    turnstile?: { reset: () => void };
  }
}

export function ContactForm({ lang }: { lang: Lang }) {
  const t = ui[lang];
  const [state, action, pending] = useActionState(sendMessage, initialContactState);
  // A Turnstile token works once: get a fresh one after every answer from the server.
  useEffect(() => {
    if (state.status !== 'idle') window.turnstile?.reset();
  }, [state]);
  const { errors, values } = state;
  // Re-mount the fields after each answer so they show the values the server sent back.
  const key = `${state.status}-${state.message}-${values.name}-${values.email}-${values.message.length}`;

  return (
    <form action={action} className="form" aria-describedby="form-note">
      {/* Tells the server which language to answer in; works without JavaScript too. */}
      <input type="hidden" name="lang" value={lang} />
      <div key={`name-${key}`}>
        <label htmlFor="name" className="small">
          {t.yourName}
        </label>
        <input
          id="name"
          name="name"
          className="field"
          autoComplete="name"
          required
          maxLength={100}
          defaultValue={values.name}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? 'name-error' : undefined}
        />
        {errors.name ? (
          <p id="name-error" className="field-error small">
            {errors.name}
          </p>
        ) : null}
      </div>

      <div key={`email-${key}`}>
        <label htmlFor="email" className="small">
          {t.yourEmail}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          className="field"
          autoComplete="email"
          required
          maxLength={254}
          defaultValue={values.email}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? 'email-error' : undefined}
        />
        {errors.email ? (
          <p id="email-error" className="field-error small">
            {errors.email}
          </p>
        ) : null}
      </div>

      <div className="full" key={`message-${key}`}>
        <label htmlFor="message" className="small">
          {t.yourMessage}
        </label>
        <textarea
          id="message"
          name="message"
          className="field"
          required
          minLength={10}
          maxLength={5000}
          defaultValue={values.message}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? 'message-error' : undefined}
        />
        {errors.message ? (
          <p id="message-error" className="field-error small">
            {errors.message}
          </p>
        ) : null}
      </div>

      {/* Hidden from people and assistive tech; bots that fill every field reveal themselves here. */}
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="website">{t.leaveEmpty}</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {TURNSTILE_SITE_KEY ? (
        <div className="full">
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
          <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} data-theme="dark" data-language={lang} />
        </div>
      ) : null}

      <div className="full form__send">
        <button type="submit" className="button" disabled={pending}>
          {pending ? t.sending : t.send}
          <Arrow />
        </button>
        <p id="form-note" className="small muted">
          {t.formNote}
        </p>
      </div>

      <p className="form__status" role="status" aria-live="polite" data-status={state.status}>
        {state.status === 'idle' ? null : state.message}
      </p>
    </form>
  );
}
