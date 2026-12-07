// Security headers for every response. Pure, so next.config.ts and the unit tests share it.

const TURNSTILE = 'https://challenges.cloudflare.com';

export function securityHeaders({ dev }: { dev: boolean }) {
  // 'unsafe-inline' scripts: Next's static pages carry inline bootstrap scripts; nonces would force every
  // request to render dynamically. The page renders no visitor input, so there is nothing to inject.
  const csp = [
    "default-src 'self'",
    // challenges.cloudflare.com: the Turnstile anti-spam check on the contact form (script + its iframe).
    `script-src 'self' 'unsafe-inline' ${TURNSTILE}${dev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${dev ? ' ws:' : ''}`,
    // Live demos open in a new tab; the only frame is the Turnstile check.
    `frame-src ${TURNSTILE}`,
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "manifest-src 'self'",
    ...(dev ? [] : ['upgrade-insecure-requests']),
  ].join('; ');

  return [
    { key: 'Content-Security-Policy', value: csp },
    { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  ];
}
