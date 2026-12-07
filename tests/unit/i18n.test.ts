import { test } from 'node:test';
import assert from 'node:assert/strict';
import { site } from '../../content/site.ts';
import { projects, type Project } from '../../content/projects.ts';
import { ui } from '../../content/ui.ts';

// Texts allowed to read the same in both languages: names, tools, dates. Anything else identical is a forgotten translation.
const SAME = new Set([
  'Rayen Kekli', 'Jade Mobilier', 'Chaîne et Trame', 'Loyaltix', 'Collection', 'Menu', 'CV',
  '2026', '2024 – 2027', '2024 – 2025',
  'LinkedIn', 'GitHub', 'Instagram', 'Facebook',
  'Next.js', 'React', 'TypeScript', 'JavaScript', 'Python', 'Java', 'AWS', 'Next.js, Payload CMS, PostgreSQL',
  'Payload CMS', 'PostgreSQL', 'Docker', 'Playwright', 'SQLite', 'Lenis', 'Node.js', 'Express', 'Apple Wallet passes', 'Google Wallet API',
  'Ethical Hacker, Cisco Networking Academy',
]);
// Keys whose values are identifiers or addresses, never text a visitor reads.
const SKIP = new Set(['slug', 'kind', 'src', 'url', 'demoUrl', 'sourceUrl']);

// Walks the English and French versions side by side: same keys, same list lengths. Returns the texts that are identical.
function walk(en: unknown, fr: unknown, path: string): string[] {
  if (typeof en === 'string') {
    assert.equal(typeof fr, 'string', path);
    return en === fr ? [`${path}: ${en}`] : [];
  }
  if (Array.isArray(en)) {
    assert.ok(Array.isArray(fr), path);
    assert.equal(fr.length, en.length, `${path} has as many entries in French`);
    return en.flatMap((value, i) => walk(value, fr[i], `${path}[${i}]`));
  }
  if (en && typeof en === 'object') {
    const other = fr as Record<string, unknown>;
    assert.deepEqual(Object.keys(other).sort(), Object.keys(en).sort(), `${path} has the same fields in French`);
    return Object.entries(en).flatMap(([key, value]) => (SKIP.has(key) ? [] : walk(value, other[key], `${path}.${key}`)));
  }
  assert.equal(fr, en, path); // numbers: image sizes
  return [];
}

test('French has the same shape as English, and only names stay the same', () => {
  const identical = [...walk(site.en, site.fr, 'site'), ...walk(projects.en, projects.fr, 'projects'), ...walk(ui.en, ui.fr, 'ui')];
  assert.deepEqual(identical.filter((entry) => !SAME.has(entry.slice(entry.indexOf(': ') + 2))), []);
});

test('French projects keep every link and screen of the English ones', () => {
  const kept = (p: Project) => [p.slug, p.name, p.kind, p.year, p.stack, p.demoUrl, p.sourceUrl, p.shots.map((s) => [s.src, s.width, s.height])];
  assert.deepEqual(projects.fr.map(kept), projects.en.map(kept));
});

test('each language downloads its own CV', () => {
  assert.equal(site.en.cv, '/Rayen-Kekli-CV.pdf');
  assert.equal(site.fr.cv, '/Rayen-Kekli-CV-FR.pdf');
});
