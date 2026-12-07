import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import {
  readContactForm,
  validateContact,
  createRateLimiter,
  mailConfigFromEnv,
  sendContactEmail,
  clientIp,
  contactText,
  formLang,
  redisConfigFromEnv,
  sharedAllow,
  turnstileSecretFromEnv,
  verifyTurnstile,
} from '../../lib/contact.ts';

const valid = { name: 'Amira Ben Ali', email: 'amira@example.tn', message: 'We have an internship opening.' };

function form(fields: Record<string, string | Blob>) {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.append(k, v);
  return f;
}

// The browser form imports lib/contact.ts: a node: import there ships a ~200 KB copy of it to every visitor.
test('lib/contact.ts imports nothing from Node', () => {
  assert.doesNotMatch(readFileSync(new URL('../../lib/contact.ts', import.meta.url), 'utf8'), /from ['"]node:/);
});

describe('readContactForm', () => {
  test('returns trimmed strings, with an empty honeypot when it is missing', () => {
    assert.deepEqual(readContactForm(form({ name: '  Amira ', email: ' a@b.tn ', message: ' Hello there friend ' })), {
      name: 'Amira',
      email: 'a@b.tn',
      message: 'Hello there friend',
      website: '',
      'cf-turnstile-response': '',
    });
  });

  test('returns null when a field is a file instead of text', () => {
    assert.equal(readContactForm(form({ name: new Blob(['x']), email: 'a@b.tn', message: 'Hello there friend' })), null);
  });

  test('returns null when the action is called with something that is not form data', () => {
    // Server Actions are public endpoints: a caller can send any serialisable value instead of a form.
    for (const bogus of ['name=x', { name: 'x' }, null, undefined, 42]) {
      assert.equal(readContactForm(bogus as unknown as FormData), null);
    }
  });

  test('treats a missing field as empty text', () => {
    assert.deepEqual(readContactForm(form({})), { name: '', email: '', message: '', website: '', 'cf-turnstile-response': '' });
  });
});

describe('validateContact', () => {
  test('accepts a complete message', () => {
    assert.deepEqual(validateContact(valid), { ok: true, data: valid });
  });

  const rejected: [string, Partial<typeof valid>, 'name' | 'email' | 'message'][] = [
    ['empty name', { name: '' }, 'name'],
    ['name over 100 characters', { name: 'a'.repeat(101) }, 'name'],
    ['name with a line break', { name: 'Amira\nBcc: x@y.z' }, 'name'],
    ['email without a domain dot', { email: 'amira@example' }, 'email'],
    ['email without @', { email: 'amira.example.tn' }, 'email'],
    ['email with a space', { email: 'am ira@example.tn' }, 'email'],
    ['email with a line break', { email: 'a@b.tn\r\nBcc: x@y.z' }, 'email'],
    ['email over 254 characters', { email: `${'a'.repeat(250)}@b.tn` }, 'email'],
    ['message under 10 characters', { message: 'Hi there' }, 'message'],
    ['message over 5000 characters', { message: 'a'.repeat(5001) }, 'message'],
  ];
  for (const [label, change, field] of rejected) {
    test(`rejects ${label}`, () => {
      const result = validateContact({ ...valid, ...change });
      assert.equal(result.ok, false);
      if (!result.ok) {
        assert.ok(result.errors[field], `expected an error on ${field}`);
        assert.deepEqual(Object.keys(result.errors), [field]);
      }
    });
  }

  test('accepts the boundary lengths', () => {
    assert.equal(validateContact({ ...valid, name: 'a'.repeat(100), message: 'a'.repeat(5000) }).ok, true);
    assert.equal(validateContact({ ...valid, message: 'a'.repeat(10) }).ok, true);
  });

  test('answers in French when asked, and in English by default', () => {
    const fr = validateContact({ ...valid, name: '', message: 'court' }, 'fr');
    assert.ok(!fr.ok);
    assert.equal(fr.errors.name, contactText.fr.nameMissing);
    assert.equal(fr.errors.message, contactText.fr.messageShort);
    const en = validateContact({ ...valid, name: '' });
    assert.ok(!en.ok);
    assert.equal(en.errors.name, 'Please tell me your name.');
  });
});

describe('contactText', () => {
  test('every French form text is written', () => {
    assert.deepEqual(Object.keys(contactText.fr), Object.keys(contactText.en));
    for (const key of Object.keys(contactText.en) as (keyof typeof contactText.en)[]) {
      assert.notEqual(contactText.fr[key], contactText.en[key], key);
    }
  });
});

describe('formLang', () => {
  test('reads fr, and falls back to en for anything else', () => {
    assert.equal(formLang(form({ lang: 'fr' })), 'fr');
    // A Server Action is a public endpoint: the field can be missing, tampered with, a file, or not form data at all.
    for (const bogus of [form({ lang: 'en' }), form({ lang: 'de' }), form({ lang: ' fr' }), form({}), form({ lang: new Blob(['fr']) }), 'lang=fr', null]) {
      assert.equal(formLang(bogus as FormData), 'en');
    }
  });
});

describe('createRateLimiter', () => {
  test('allows the limit, blocks the next one, and allows again after the window', () => {
    const allow = createRateLimiter({ limit: 5, windowMs: 600_000 });
    for (let i = 0; i < 5; i++) assert.equal(allow('1.2.3.4', 1_000 + i), true);
    assert.equal(allow('1.2.3.4', 2_000), false);
    assert.equal(allow('5.6.7.8', 2_000), true, 'another visitor is not blocked');
    assert.equal(allow('1.2.3.4', 1_000 + 600_000), true);
  });

  test('forgets the oldest visitors past maxKeys so memory stays bounded', () => {
    const allow = createRateLimiter({ limit: 1, windowMs: 600_000, maxKeys: 2 });
    assert.equal(allow('a', 1), true);
    assert.equal(allow('b', 2), true);
    assert.equal(allow('c', 3), true);
    assert.equal(allow('a', 4), true, '"a" was evicted, so it starts fresh');
    assert.equal(allow('c', 5), false, '"c" is still tracked');
  });
});

describe('mailConfigFromEnv', () => {
  test('is null without an API key or a recipient', () => {
    assert.equal(mailConfigFromEnv({ CONTACT_TO_EMAIL: 'me@x.tn' }), null);
    assert.equal(mailConfigFromEnv({ RESEND_API_KEY: 're_1' }), null);
    assert.equal(mailConfigFromEnv({ RESEND_API_KEY: ' ', CONTACT_TO_EMAIL: 'me@x.tn' }), null);
  });

  test('defaults the sender to the Resend test address', () => {
    assert.deepEqual(mailConfigFromEnv({ RESEND_API_KEY: 're_1', CONTACT_TO_EMAIL: 'me@x.tn' }), {
      apiKey: 're_1',
      to: 'me@x.tn',
      from: 'Portfolio <onboarding@resend.dev>',
    });
  });

  test('uses CONTACT_FROM_EMAIL when set', () => {
    assert.equal(
      mailConfigFromEnv({ RESEND_API_KEY: 're_1', CONTACT_TO_EMAIL: 'me@x.tn', CONTACT_FROM_EMAIL: 'Site <hi@rayen.dev>' })?.from,
      'Site <hi@rayen.dev>',
    );
  });
});

describe('sendContactEmail', () => {
  const config = { apiKey: 're_test', to: 'me@x.tn', from: 'Portfolio <onboarding@resend.dev>' };

  test('posts a plain-text email to Resend with the visitor as reply-to', async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const fakeFetch = (async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return new Response('{"id":"1"}', { status: 200 });
    }) as unknown as typeof fetch;
    const message = 'Line one\n<script>alert("x")</script>\n"quoted" & done';

    assert.equal(await sendContactEmail({ ...valid, message }, config, fakeFetch), true);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, 'https://api.resend.com/emails');
    assert.equal(calls[0].init.method, 'POST');
    const headers = new Headers(calls[0].init.headers);
    assert.equal(headers.get('authorization'), 'Bearer re_test');
    assert.equal(headers.get('content-type'), 'application/json');
    const body = JSON.parse(String(calls[0].init.body));
    assert.deepEqual(body.to, ['me@x.tn']);
    assert.equal(body.from, 'Portfolio <onboarding@resend.dev>');
    assert.equal(body.reply_to, 'amira@example.tn');
    assert.equal(body.subject, 'Portfolio message from Amira Ben Ali');
    assert.ok(body.text.includes(message), 'the message arrives unchanged');
    assert.ok(body.text.includes('amira@example.tn'));
    assert.equal('html' in body, false, 'never sends HTML');
    assert.ok(calls[0].init.signal, 'the request has a timeout signal');
  });

  test('returns false when Resend answers with an error, and logs only its status', async (t) => {
    const log = t.mock.method(console, 'error', () => {});
    const fakeFetch = (async () => new Response('{"message":"bad key"}', { status: 401 })) as unknown as typeof fetch;
    assert.equal(await sendContactEmail(valid, config, fakeFetch), false);
    assert.deepEqual(log.mock.calls.map((c) => c.arguments), [['contact form: Resend answered', 401]]);
  });

  test('returns false when the network call throws, and never logs the message: it can quote the key', async (t) => {
    const log = t.mock.method(console, 'error', () => {});
    const fakeFetch = (async () => {
      throw new TypeError('Bearer re_test is not a legal HTTP header value');
    }) as unknown as typeof fetch;
    assert.equal(await sendContactEmail(valid, config, fakeFetch), false);
    assert.deepEqual(log.mock.calls.map((c) => c.arguments), [['contact form: could not reach Resend', 'TypeError']]);
  });
});

describe('clientIp', () => {
  test('trusts x-real-ip first: a visitor can add their own x-forwarded-for', () => {
    assert.equal(clientIp(new Headers({ 'x-forwarded-for': '6.6.6.6, 41.226.1.1', 'x-real-ip': '41.226.1.1' })), '41.226.1.1');
  });
  test('falls back to the first x-forwarded-for hop, then to "unknown"', () => {
    assert.equal(clientIp(new Headers({ 'x-forwarded-for': '41.226.1.1, 10.0.0.1' })), '41.226.1.1');
    assert.equal(clientIp(new Headers()), 'unknown');
  });
});

describe('shared rate limit (Upstash)', () => {
  const config = { url: 'https://db.upstash.io', token: 't' };
  const answer = (count: number) => (async () => new Response(JSON.stringify([{ result: 'OK' }, { result: count }]))) as typeof fetch;

  test('reads either variable naming, and is off without both values', () => {
    assert.deepEqual(redisConfigFromEnv({ KV_REST_API_URL: 'https://db.upstash.io/', KV_REST_API_TOKEN: 't' }), config);
    assert.deepEqual(redisConfigFromEnv({ UPSTASH_REDIS_REST_URL: 'https://db.upstash.io', UPSTASH_REDIS_REST_TOKEN: 't' }), config);
    assert.equal(redisConfigFromEnv({ UPSTASH_REDIS_REST_URL: 'https://db.upstash.io' }), null);
  });

  test('allows up to the limit and stores a hash, never the IP', async () => {
    let body = '';
    const spy = (async (_url: string, init: RequestInit) => {
      body = String(init.body);
      return new Response(JSON.stringify([{ result: 'OK' }, { result: 5 }]));
    }) as unknown as typeof fetch;
    assert.equal(await sharedAllow(config, '41.226.1.1', { limit: 5, windowMs: 1000 }, spy), true);
    assert.ok(!body.includes('41.226.1.1'));
    assert.ok(body.includes(`contact:${createHash('sha256').update('41.226.1.1').digest('hex')}`));
    assert.equal(await sharedAllow(config, 'x', { limit: 5, windowMs: 1000 }, answer(6)), false);
  });

  test('answers null when Redis fails, so the in-memory limit takes over', async () => {
    const down = (async () => new Response('', { status: 500 })) as typeof fetch;
    const throws = (async () => { throw new Error('offline'); }) as typeof fetch;
    assert.equal(await sharedAllow(config, 'x', { limit: 5, windowMs: 1000 }, down), null);
    assert.equal(await sharedAllow(config, 'x', { limit: 5, windowMs: 1000 }, throws), null);
  });
});

describe('Turnstile', () => {
  test('is on only when both keys are set', () => {
    assert.equal(turnstileSecretFromEnv({ TURNSTILE_SECRET_KEY: 's', NEXT_PUBLIC_TURNSTILE_SITE_KEY: 'k' }), 's');
    assert.equal(turnstileSecretFromEnv({ TURNSTILE_SECRET_KEY: 's' }), null);
    assert.equal(turnstileSecretFromEnv({}), null);
  });

  test('passes only when Cloudflare says success, and fails closed on errors or a missing token', async () => {
    const ok = (async () => new Response(JSON.stringify({ success: true }))) as typeof fetch;
    const no = (async () => new Response(JSON.stringify({ success: false }))) as typeof fetch;
    const throws = (async () => { throw new Error('offline'); }) as typeof fetch;
    assert.equal(await verifyTurnstile('s', 'token', '1.2.3.4', ok), true);
    assert.equal(await verifyTurnstile('s', 'token', '1.2.3.4', no), false);
    assert.equal(await verifyTurnstile('s', 'token', '1.2.3.4', throws), false);
    assert.equal(await verifyTurnstile('s', '', '1.2.3.4', ok), false);
  });
});
