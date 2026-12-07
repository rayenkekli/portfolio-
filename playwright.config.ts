import { defineConfig } from '@playwright/test';

// End-to-end tests run against the production build, in the Edge already installed on this machine
// (channel: 'msedge'), so no browser download is needed. Each run starts a fresh server on its own port:
// the contact form's rate limit lives in server memory and must start empty.
const PORT = 3400;

export default defineConfig({
  testDir: 'tests/e2e',
  workers: 1,
  reporter: [['list']],
  use: { baseURL: `http://127.0.0.1:${PORT}`, channel: 'msedge', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: {
    command: `npm run build && npx next start -p ${PORT} -H 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false,
    timeout: 300_000,
    // No email settings: the form must explain that it is not set up, never pretend to send.
    env: { RESEND_API_KEY: '', CONTACT_TO_EMAIL: '' },
  },
});
