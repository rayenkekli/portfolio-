import { readFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';
import { projects as allProjects } from '../../content/projects';
import { site as allSites } from '../../content/site';
import { ui } from '../../content/ui';
import { contactText } from '../../lib/contact';

// The English page at /; the French one is tested on its own below.
const projects = allProjects.en;
const site = allSites.en;

async function fillContact(page: Page, message = 'We have a 4-month internship opening in Tunis.') {
  await page.getByLabel('Your name').fill('Amira Ben Ali');
  await page.getByLabel('Your email').fill('amira@example.tn');
  await page.getByLabel('Your message').fill(message);
}

test.describe('page', () => {
  test('loads without console errors or CSP violations, in both languages', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    for (const path of ['/', '/fr']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
    }
    expect(errors).toEqual([]);
  });

  test('has one h1 with the name and a heading on every section', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText('Rayen Kekli');
    for (const name of ['Projects', 'About me', 'Contact me']) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeAttached();
    }
  });

  test('the name in the nav reloads the page from the top', async ({ page }) => {
    await page.goto('/#contact');
    const name = page.getByRole('banner').getByRole('link', { name: 'Rayen Kekli' });
    await expect(name).toHaveAttribute('href', '/');
    await name.click();
    await expect(page).toHaveURL(/\/$/);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('nav links reach each section', async ({ page, isMobile }) => {
    await page.goto('/');
    for (const [label, id] of [
      ['Projects', 'projects'],
      ['About me', 'about'],
      ['Contact me', 'contact'],
    ]) {
      if (isMobile && label !== 'Contact me') {
        await page.getByText('Menu', { exact: true }).click();
        await page.locator('.nav__menu').getByRole('link', { name: label }).click();
        await expect(page.locator('.nav__menu')).not.toHaveAttribute('open');
      } else {
        await page.getByRole('banner').getByRole('link', { name: label, exact: true }).click();
      }
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`#${id}`).getByRole('heading', { level: 2, name: label, exact: true })).toBeInViewport();
    }
  });

  test('the phone layout never scrolls sideways, in both languages', async ({ page }) => {
    for (const path of ['/', '/fr']) {
      await page.goto(path);
      const { scroll, inner } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, inner: window.innerWidth }));
      expect(scroll, path).toBeLessThanOrEqual(inner);
    }
  });

  test('sends the security headers', async ({ request }) => {
    const res = await request.get('/');
    const h = res.headers();
    expect(h['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(h['content-security-policy']).toContain("object-src 'none'");
    expect(h['x-frame-options']).toBe('DENY');
    expect(h['x-content-type-options']).toBe('nosniff');
    expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(h['x-powered-by']).toBeUndefined();
  });
});

test.describe('social links', () => {
  test('each profile with an address opens in a new tab from the contact section and the footer; empty ones are hidden', async ({ page }) => {
    await page.goto('/');
    for (const where of [page.locator('#contact'), page.locator('footer')]) {
      for (const s of site.socials) {
        const link = where.getByRole('link', { name: new RegExp(`^${s.name}\\b`) });
        if (s.url) {
          await expect(link).toHaveAttribute('href', s.url);
          await expect(link).toHaveAttribute('target', '_blank');
          await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        } else {
          await expect(link).toHaveCount(0);
        }
      }
    }
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('shows the first screen fully, with nothing waiting on an animation', async ({ page }) => {
    await page.goto('/');
    for (const el of [page.locator('h1'), page.locator('.hero__statement'), page.locator('.hero__portrait img')]) {
      await expect(el).toBeVisible();
      expect(await el.evaluate((n) => getComputedStyle(n).opacity)).toBe('1');
    }
  });
});

test.describe('hero', () => {
  test('the photo stays inside the screen on tall, narrow phones', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phone sizes only');
    // The photo's height follows the screen's height; on tall, narrow screens its width must still fit.
    for (const [width, height] of [[320, 800], [360, 800], [390, 844], [412, 915], [430, 932]]) {
      await page.setViewportSize({ width, height });
      for (const path of ['/', '/fr']) {
        await page.goto(path);
        const box = (await page.locator('.hero__portrait').boundingBox())!;
        expect(box.x, `${width}×${height} ${path} left edge`).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width, `${width}×${height} ${path} right edge`).toBeLessThanOrEqual(width);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${width}×${height} ${path} sideways`).toBeLessThanOrEqual(0);
      }
    }
  });

  test('shows Rayen’s portrait with a description, cut out on the black page', async ({ page }) => {
    await page.goto('/');
    const portrait = page.locator('.hero__portrait img');
    await expect(portrait).toBeVisible();
    await expect(portrait).toHaveAttribute('alt', /Rayen Kekli/);
    // The cut-out has a transparent background, so the page shows through around it.
    await expect(portrait).toHaveAttribute('src', /portrait/);
  });
});

test.describe('projects', () => {
  test('each project opens its live website in a new tab, or says the demo is coming soon', async ({ page }) => {
    await page.goto('/#projects');
    await expect(page.locator('article.project')).toHaveCount(projects.length);
    for (const p of projects) {
      const card = page.locator('article.project', { has: page.getByRole('heading', { level: 3, name: p.name, exact: true }) });
      const demo = card.getByRole('link', { name: /live demo/i });
      if (p.demoUrl) {
        await expect(demo).toHaveAttribute('href', p.demoUrl);
        await expect(demo).toHaveAttribute('target', '_blank');
        await expect(demo).toHaveAttribute('rel', 'noopener noreferrer');
      } else {
        await expect(card.getByText('Live demo coming soon')).toBeVisible();
        await expect(demo).toHaveCount(0);
      }
    }
  });

  test('keeps the rows clean: screens appear only behind "View designs"', async ({ page }) => {
    await page.goto('/#projects');
    await expect(page.locator('#projects img:visible')).toHaveCount(0);
  });

  test('"View designs" opens each project’s screens; Close and Escape shut it and focus returns', async ({ page }) => {
    await page.goto('/#projects');
    for (const [i, p] of projects.filter((p) => p.shots.length).entries()) {
      const card = page.locator('article.project', { has: page.getByRole('heading', { level: 3, name: p.name, exact: true }) });
      const open = card.getByRole('button', { name: /view designs/i });
      const dialog = page.getByRole('dialog', { name: p.name });
      // Rows slide up as they scroll in: scroll first so the click aims at where the button settles.
      await open.scrollIntoViewIfNeeded();
      await open.click();
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole('img')).toHaveCount(p.shots.length);
      // The first screen really loads (right path, allowed by the CSP).
      await expect.poll(() => dialog.getByRole('img').first().evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      if (i === 0) await page.keyboard.press('Escape');
      else await dialog.getByRole('button', { name: 'Close' }).click();
      await expect(dialog).toBeHidden();
      await expect(open).toBeFocused();
    }
  });
});

test.describe('case studies', () => {
  const study = (page: Page, name: string) =>
    page.locator('article.project', { has: page.getByRole('heading', { level: 3, name, exact: true }) }).locator('details');

  test('each project folds out its problem, work, hard part and status', async ({ page }) => {
    await page.goto('/#projects');
    for (const p of projects) {
      expect(p.caseStudy.map((part) => part.label)).toEqual(['Problem', 'What I built', 'Hard part', 'Status']);
      await expect(study(page, p.name).locator('dl')).toBeHidden();
      await study(page, p.name).locator('summary').click();
      for (const part of p.caseStudy) await expect(study(page, p.name).getByText(part.text, { exact: true })).toBeVisible();
    }
    // Nothing spills sideways once every study is open.
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });

  test('opens from the keyboard', async ({ page }) => {
    await page.goto('/#projects');
    await study(page, projects[0].name).locator('summary').press('Enter');
    await expect(study(page, projects[0].name).locator('dl')).toBeVisible();
  });
});

test.describe('contact form', () => {
  test('a bot that fills the hidden field gets the normal thank-you and nothing is sent', async ({ page }) => {
    await page.goto('/#contact');
    await fillContact(page);
    await page.locator('#website').evaluate((el: HTMLInputElement) => (el.value = 'https://spam.example'));
    await page.getByRole('button', { name: 'Send message' }).click();
    // With no email settings a real send would say "not set up": a thank-you proves the honeypot stopped it first.
    await expect(page.getByRole('status')).toHaveText(/Thank you/);
  });

  test('without email settings it says so and keeps what was typed', async ({ page, isMobile }) => {
    test.skip(isMobile, 'one real submission per run is enough; the rate limit allows five');
    await page.goto('/#contact');
    await fillContact(page);
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByRole('status')).toHaveText(/not set up yet/);
    await expect(page.getByLabel('Your name')).toHaveValue('Amira Ben Ali');
    await expect(page.getByLabel('Your message')).toHaveValue('We have a 4-month internship opening in Tunis.');
  });

  test('the server rejects what the browser checks would have stopped', async ({ page, isMobile }) => {
    test.skip(isMobile, 'server validation does not depend on the viewport');
    await page.goto('/#contact');
    await fillContact(page, 'Too short');
    // Remove the browser's own checks to prove the server validates on its own.
    await page.locator('form.form').evaluate((f: HTMLFormElement) => (f.noValidate = true));
    await page.getByLabel('Your email').fill('not-an-email');
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByLabel('Your email')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByLabel('Your message')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByText('Please write at least 10 characters.')).toBeVisible();
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the case studies still open', async ({ page }) => {
    await page.goto('/#projects');
    const study = page.locator('article.project details').first();
    await study.locator('summary').click();
    await expect(study.locator('dl')).toBeVisible();
  });

  test('the contact form still posts to the server', async ({ page, isMobile }) => {
    test.skip(isMobile, 'one no-JavaScript submission per run');
    await page.goto('/#contact');
    await fillContact(page);
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.locator('.form__status')).toHaveText(/not set up yet/);
  });

  test('the French form answers in French', async ({ page, isMobile }) => {
    test.skip(isMobile, 'one no-JavaScript submission per run');
    await page.goto('/fr#contact');
    await page.getByLabel(ui.fr.yourName).fill('Amira Ben Ali');
    await page.getByLabel(ui.fr.yourEmail).fill('amira@example.tn');
    await page.getByLabel(ui.fr.yourMessage).fill('Nous avons un stage de 4 mois à Tunis.');
    await page.getByRole('button', { name: ui.fr.send }).click();
    await expect(page.locator('.form__status')).toHaveText(contactText.fr.notSetUp);
  });
});

test.describe('CV', () => {
  test('downloads from the hero and the contact section', async ({ page }) => {
    await page.goto('/');
    for (const where of [page.locator('.hero'), page.locator('#contact')]) {
      const link = where.getByRole('link', { name: /download cv/i });
      await expect(link).toHaveAttribute('href', site.cv);
      await expect(link).toHaveAttribute('download', '');
    }
  });

  test('is served unchanged and kept out of search results, unlike the page', async ({ request }) => {
    const res = await request.get(site.cv);
    expect(res.headers()['content-type']).toBe('application/pdf');
    expect(res.headers()['x-robots-tag']).toBe('noindex');
    expect((await res.body()).equals(readFileSync(`public${site.cv}`))).toBe(true);
    expect((await request.get('/')).headers()['x-robots-tag']).toBeUndefined();
  });
});

test('the AWS badge can be verified on Credly, in a new tab', async ({ page }) => {
  await page.goto('/#about');
  const entry = page.locator('.entry', { has: page.getByRole('heading', { level: 3, name: 'AWS Cloud Quest: Cloud Practitioner badge' }) });
  const link = entry.getByRole('link', { name: /verify on credly/i });
  await expect(link).toHaveAttribute('href', 'https://www.credly.com/badges/cf256648-b0d9-4aed-b869-06d08cd871fe/public_url');
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
});

test.describe('when shared', () => {
  for (const [path, lang] of [['/', 'en'], ['/fr', 'fr']] as const) {
    test(`LinkedIn, WhatsApp and X get a 1200×630 JPEG with a description, in the page's language (${path})`, async ({ page, request }) => {
      await page.goto(path);
      const meta = (key: string) => page.locator(`meta[property="${key}"], meta[name="${key}"]`).getAttribute('content');
      expect(await meta('og:image:width')).toBe('1200');
      expect(await meta('og:image:height')).toBe('630');
      expect(await meta('og:image:alt')).toBe(allSites[lang].shareImageAlt);
      expect(await meta('og:image:alt')).toContain(site.name);
      for (const key of ['og:image', 'twitter:image']) {
        const url = new URL((await meta(key)) ?? '');
        expect(url.pathname).toBe(`/og/${lang}.jpg`);
        const res = await request.get(url.pathname + url.search);
        expect(res.headers()['content-type']).toBe('image/jpeg');
        expect((await res.body()).length).toBeLessThan(300_000);
      }
    });
  }
});

test('Google may index the page and finds it in the sitemap', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Allow: /');
  // Blocking the CV here would hide its noindex header from Google.
  expect(robots).not.toContain('Disallow');
  expect(robots).toMatch(/Sitemap: https?:\/\/\S+\/sitemap\.xml/);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap.match(/<loc>https?:\/\/[^<]+<\/loc>/g)).toHaveLength(2);
  expect(sitemap).toMatch(/<loc>https?:\/\/[^<]+\/fr<\/loc>/);
});

test.describe('French', () => {
  const fr = allSites.fr;

  test('the French page is in French', async ({ page }) => {
    await page.goto('/fr');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.locator('h1')).toHaveText('Rayen Kekli');
    for (const name of [ui.fr.projects, ui.fr.about, ui.fr.contact]) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeAttached();
    }
    await expect(page).toHaveTitle(`${fr.name} · ${fr.role}`);
    await expect(page.locator('.hero__statement')).toHaveText(fr.statement);
  });

  test('the switch goes to French and back', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    // Visible in the bar on every width, without opening the phone menu. Its name starts with what is shown (FR),
    // for voice control, then says the language in full for screen readers.
    const toFrench = page.getByRole('banner').getByRole('link', { name: 'FR Français', exact: true });
    await expect(toFrench).toBeVisible();
    await expect(toFrench).toHaveAttribute('href', '/fr');
    await expect(toFrench).toHaveAttribute('hreflang', 'fr');
    await toFrench.click();
    await expect(page).toHaveURL(/\/fr$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    const toEnglish = page.getByRole('banner').getByRole('link', { name: 'EN English', exact: true });
    await expect(toEnglish).toBeVisible();
    await expect(toEnglish).toHaveAttribute('href', '/');
    await toEnglish.click();
    await expect(page).toHaveURL(/:\d+\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('/en sends to /, other language codes are not found', async ({ page, request }) => {
    // Redirects match any letter case, so /EN lands on / too.
    for (const path of ['/en', '/EN']) {
      await page.goto(path);
      await expect(page).toHaveURL(/:\d+\/$/);
    }
    for (const path of ['/de', '/FR', '/fr/extra', '/a/b']) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
  });

  test('each page names the other as its translation', async ({ page }) => {
    for (const path of ['/', '/fr']) {
      await page.goto(path);
      const pathOf = async (selector: string) => new URL((await page.locator(selector).getAttribute('href')) ?? '').pathname;
      expect(await pathOf('link[rel="alternate"][hreflang="en"]')).toBe('/');
      expect(await pathOf('link[rel="alternate"][hreflang="fr"]')).toBe('/fr');
      expect(await pathOf('link[rel="alternate"][hreflang="x-default"]')).toBe('/');
      expect(await pathOf('link[rel="canonical"]')).toBe(path);
    }
  });

  test('the French CV downloads from /fr and is kept out of search results', async ({ page, request }) => {
    await page.goto('/fr');
    for (const where of [page.locator('.hero'), page.locator('#contact')]) {
      const link = where.getByRole('link', { name: ui.fr.downloadCv });
      await expect(link).toHaveAttribute('href', fr.cv);
      await expect(link).toHaveAttribute('download', '');
    }
    const res = await request.get(fr.cv);
    expect(res.headers()['content-type']).toBe('application/pdf');
    expect(res.headers()['x-robots-tag']).toBe('noindex');
    expect((await res.body()).equals(readFileSync(`public${fr.cv}`))).toBe(true);
  });

  test('nothing spills sideways once every French case study is open', async ({ page }) => {
    await page.goto('/fr#projects');
    for (const summary of await page.locator('article.project details summary').all()) await summary.click();
    await expect(page.locator('article.project details[open]')).toHaveCount(allProjects.fr.length);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });

  test('top bar items never overlap on a phone', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'the phone bar is the tight one');
    // 390: most phones; 320: the narrowest still in use.
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 700 });
      for (const path of ['/', '/fr']) {
        await page.goto(path);
        // Left to right: the name, the language switch, "Contact me", "Menu".
        const boxes = [];
        for (const selector of ['.wordmark', '.nav__lang', '.nav .button', '.nav__menu summary']) {
          const box = await page.locator(selector).boundingBox();
          expect(box, `${width} ${path} ${selector} is shown`).not.toBeNull();
          boxes.push(box!);
        }
        expect(boxes[0].x).toBeGreaterThanOrEqual(0);
        // At least 4 px of air between neighbours, so the switch never reads as part of the name.
        for (let i = 1; i < boxes.length; i++) expect(boxes[i - 1].x + boxes[i - 1].width + 4, `${width} ${path} item ${i}`).toBeLessThanOrEqual(boxes[i].x);
        expect(boxes[3].x + boxes[3].width).toBeLessThanOrEqual(width);
        // A tap target of at least 24 × 24 px (WCAG 2.5.8).
        expect(Math.min(boxes[1].width, boxes[1].height), `${width} ${path} switch size`).toBeGreaterThanOrEqual(24);
      }
    }
  });
});
