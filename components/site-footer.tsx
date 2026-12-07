import { site, socialLinks } from '@/content/site';
import { ui } from '@/content/ui';
import type { Lang } from '@/lib/lang';

export function SiteFooter({ lang }: { lang: Lang }) {
  const s = site[lang];
  const t = ui[lang];
  return (
    <footer className="footer">
      <div className="footer__cols">
        <ul>
          <li>{s.name}</li>
          <li>{s.role}</li>
          <li>{s.city}</li>
        </ul>
        <ul>
          <li>{t.onThisPage}</li>
          <li>
            <a href="#projects">{t.projects}</a>
          </li>
          <li>
            <a href="#about">{t.about}</a>
          </li>
          <li>
            <a href="#contact">{t.contact}</a>
          </li>
        </ul>
        <ul>
          <li>{t.findMe}</li>
          {socialLinks.map((link) => (
            <li key={link.name}>
              <a href={link.url} target="_blank" rel="noopener noreferrer">
                {link.name}
                <span className="sr-only"> {t.newTab}</span>
              </a>
            </li>
          ))}
        </ul>
        <ul>
          <li>{t.available}</li>
          <li>{s.availability}</li>
        </ul>
      </div>
      {/* The name runs from margin to margin. The viewBox is fitted to the measured ink of the set name
          (Hanken Grotesk 400 at size 200, tracking -10: x 15–912, y 10–190), so it never wraps. Re-measure if the name or font changes. */}
      <svg className="footer__mark" viewBox="13 8 901 184" role="img" aria-label={s.name}>
        <text x="0" y="150" fontSize="200" letterSpacing="-10">
          {s.name}
        </text>
      </svg>
      <p className="footer__legal small">
        © 2026 {s.name}. {t.madeWith}
      </p>
    </footer>
  );
}
