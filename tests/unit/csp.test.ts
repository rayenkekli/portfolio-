import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { securityHeaders } from '../../lib/csp.ts';

const header = (list: { key: string; value: string }[], key: string) => list.find((h) => h.key === key)?.value;

describe('securityHeaders', () => {
  test('locks down framing, plugins, forms and base URLs', () => {
    const csp = header(securityHeaders({ dev: false }), 'Content-Security-Policy') ?? '';
    for (const part of ["default-src 'self'", "frame-ancestors 'none'", "object-src 'none'", "form-action 'self'", "base-uri 'self'"]) {
      assert.ok(csp.includes(part), `CSP has ${part}`);
    }
  });

  test('frames nothing but the Turnstile check: live demos open in a new tab instead', () => {
    const csp = header(securityHeaders({ dev: false }), 'Content-Security-Policy') ?? '';
    assert.ok(csp.includes('frame-src https://challenges.cloudflare.com;'));
    assert.match(csp, /script-src 'self' 'unsafe-inline' https:\/\/challenges\.cloudflare\.com;/);
  });

  test('production upgrades insecure requests and never allows eval', () => {
    const csp = header(securityHeaders({ dev: false }), 'Content-Security-Policy') ?? '';
    assert.ok(csp.includes('upgrade-insecure-requests'));
    assert.ok(!csp.includes("'unsafe-eval'"));
    assert.ok(!csp.includes('ws:'));
  });

  test('development allows eval and the hot-reload websocket', () => {
    const csp = header(securityHeaders({ dev: true }), 'Content-Security-Policy') ?? '';
    assert.ok(csp.includes("'unsafe-eval'"));
    assert.ok(csp.includes('ws:'));
    assert.ok(!csp.includes('upgrade-insecure-requests'));
  });

  test('sends the standard hardening headers', () => {
    const list = securityHeaders({ dev: false });
    assert.equal(header(list, 'X-Frame-Options'), 'DENY');
    assert.equal(header(list, 'X-Content-Type-Options'), 'nosniff');
    assert.equal(header(list, 'Referrer-Policy'), 'strict-origin-when-cross-origin');
    assert.equal(header(list, 'Cross-Origin-Opener-Policy'), 'same-origin');
    assert.match(header(list, 'Strict-Transport-Security') ?? '', /max-age=\d{8,}/);
    // Opting a domain into the browsers' HSTS preload list is the domain owner's decision, never a default.
    assert.ok(!(header(list, 'Strict-Transport-Security') ?? '').includes('preload'));
    assert.match(header(list, 'Permissions-Policy') ?? '', /camera=\(\).*microphone=\(\).*geolocation=\(\)/);
  });
});
