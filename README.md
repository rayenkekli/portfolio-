# Rayen Kekli: portfolio

A one-page portfolio in Next.js, in English (`/`) and French (`/fr`), with an FR / EN switch in the top bar: a portrait hero, an index of projects with a View designs button that shows each
project's screens and a Live demo button that opens its website in a new tab, an About section, and a contact form whose backend is a Next.js Server Action that
emails you through Resend.

- Next.js 16 (App Router) and React 19. Runtime dependencies: `next`, `react`, `react-dom`, nothing else.
- Plain CSS in `app/globals.css`. Font: Hanken Grotesk, self-hosted at build time by `next/font`.
- Security headers on every response, built in `lib/csp.ts`.
- Tests: Node's built-in test runner for the logic, Playwright in your installed Edge for the page.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
```

## Test it

```bash
npm run typecheck    # TypeScript
npm test             # unit tests: contact form logic, security headers, and that every text has its French version
npm run test:e2e     # builds the site and tests it in Edge, at desktop and phone sizes
```

The end-to-end tests use the Microsoft Edge already on the machine. On a computer without Edge, run
`npx playwright install chromium` and remove `channel: 'msedge'` from `playwright.config.ts`.

## Make the contact form send email

1. Create a free account at [resend.com](https://resend.com) (no bank card needed) and create an API key.
2. Copy `.env.example` to `.env.local` and fill in `RESEND_API_KEY` and `CONTACT_TO_EMAIL`.
   Until you verify a domain in Resend, `CONTACT_TO_EMAIL` must be the address you signed up with.
3. Restart `npm run dev` and send yourself a message.

Without these settings the form tells visitors it is not set up yet; it never pretends to send.

How the form is protected:
- Every field is checked again on the server (length, email shape, no line breaks in the name or email).
- A hidden field catches bots: when it is filled, the visitor sees the normal thank-you and nothing is sent.
- Five messages per visitor per 10 minutes. With the optional Upstash Redis keys (free, see `.env.example`) the
  limit is shared by every server copy; without them each server copy keeps its own count in memory.
- Optional Cloudflare Turnstile check (free, see `.env.example`): on only when both of its keys are set.
- Messages posted from another website are refused by Next.js before the form code runs.
- The email is sent as plain text only, with the visitor's address as reply-to.

## Deploy on Vercel

1. Push this folder to a GitHub repository.
2. On [vercel.com](https://vercel.com), choose **Add New → Project**, import the repository, keep the defaults.
3. In **Settings → Environment Variables**, add `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and, if you have one,
   `CONTACT_FROM_EMAIL`, plus the optional anti-spam keys listed in `.env.example`. Redeploy.

API keys live only in `.env.local` on your computer and in Vercel's settings. Git ignores every `.env*` file except
the empty `.env.example`, so keys never reach GitHub.

The Hobby plan is free. Share links use the production domain automatically (`VERCEL_PROJECT_PRODUCTION_URL`).

## English and French

The page exists twice, built from the same components: English at `/` and French at `/fr` (the folder
`app/[lang]`; `next.config.ts` serves `/en` at `/`). Every text has an English and a French version, side by side:
`content/ui.ts` for the buttons, labels and menus, `content/site.ts` and `content/projects.ts` for the rest, and
`lib/contact.ts` for the contact form's messages. The French must have every English text: `npm test` fails when one
is missing or is still in English, apart from names (listed in `tests/unit/i18n.test.ts`). In French, `; : ? !` and
`« »` take a non-breaking space, written `\u00a0`.

## Add a project or a live demo

Everything on the page comes from two files, each with its English and its French version:

- `content/projects.ts`: the projects, in the order shown. Each has a name, a one-line descriptor, a summary, its
  stack and its case study (the fold-out in the card: Problem, What I built, Hard part, Status). The French list
  at the end of the file reuses each English project and only replaces its words.
- `content/site.ts`: your sentence and statement, availability, the facts under the hero, your portrait,
  social profiles and the About entries. Social profiles show in the contact section and the footer, in the
  order listed.

To turn on a project's live demo, paste the full address of its website into `demoUrl`:

```ts
demoUrl: 'https://jade-mobilier.vercel.app',
```

The card then shows a yellow **Live demo** button that opens that website in a new tab. While `demoUrl` is
empty, the card says "Live demo coming soon". Only complete `https://` addresses become links, so a typo never
turns into a broken button. Add `sourceUrl` the same way to show a **Source code** button for a public repository.

The **View designs** button opens the project's screens in a window over the page. To add a screen, put the
image in `public/shots/` and add a line to the project's `shots`, with `desktop(...)` for a 1440×900 capture or
`phone(...)` for a 780×1688 one, plus a short caption and a description for screen readers. An empty `shots`
list hides the button.

The portrait is `public/portrait.png`, a cut-out with a transparent background so the page's black shows around
it. To change it, replace that file with another transparent PNG and update `portrait` in `content/site.ts`
(its `width`, `height` and `alt`).

## Change the CV or the share image

- CVs: replace `public/Rayen-Kekli-CV.pdf` (English page) or `public/Rayen-Kekli-CV-FR.pdf` (French page). Anyone can
  download them, but `next.config.ts` asks search engines not to list them. Do not block
  them in `app/robots.ts`: search engines must fetch them to see that request.
- Share images (the card LinkedIn and WhatsApp show): `public/og/en.jpg` and `public/og/fr.jpg`, 1200×630, under
  300 KB, described by `shareImageAlt` in `content/site.ts`. After a new photo, role or availability, run
  `npm run build`, then `npx next start -p 3410`, then in another terminal `node .archive/og/make.mjs en` and
  `node .archive/og/make.mjs fr` (that script is kept on Rayen's computer only, not in this repository).

## Before you go live

- Set the email settings on Vercel and send a test message.
- In `content/projects.ts`, paste each project's live address into `demoUrl`.
- In `content/site.ts`, check the LinkedIn and GitHub addresses and add your Instagram and Facebook ones.
- Ask the owners of Jade Mobilier and Chaîne et Trame if they are happy to appear here.

## Where the picture comes from

The portrait is Rayen's own photograph, cut out of its white background on this computer with the open-source
rembg tool, and the white taken out of its soft edges so the hair shows no pale halo on the black page; nothing was
uploaded anywhere. The previous portrait is kept in `.archive/portrait-previous.png` (git-ignored). If a new photo
seems not to change in `npm run dev`, delete `.next/dev/cache/images`: the image optimiser keeps resized copies by
address. The project screenshots were captured from local runs of each
project; the ones shown live in `public/shots/`, and the full set is kept in `.archive/shots/` (git-ignored).
# portfolio-
