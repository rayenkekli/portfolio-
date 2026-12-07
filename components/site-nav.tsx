import { site } from '@/content/site';
import { ui } from '@/content/ui';
import { homePath, type Lang } from '@/lib/lang';
import { NavMenu } from './nav-menu';

export function SiteNav({ lang }: { lang: Lang }) {
  const t = ui[lang];
  const other: Lang = lang === 'en' ? 'fr' : 'en';
  return (
    <header className="nav">
      {/* A plain link, not next/link: clicking the name reloads the page from the top. */}
      <a href={homePath[lang]} className="wordmark">
        {site[lang].name}
        <span aria-hidden="true">.</span>
      </a>
      <nav aria-label={t.mainNav} className="nav__right">
        <ul className="nav__links">
          <li className="nav__wide">
            <a href="#projects">{t.projects}</a>
          </li>
          <li className="nav__wide">
            <a href="#about">{t.about}</a>
          </li>
          <li>
            {/* Shows the code (FR / EN), which voice control users can say; screen readers also hear the language's
                own name, read in that language. */}
            <a href={homePath[other]} className="nav__lang" lang={other} hrefLang={other}>
              {other.toUpperCase()}
              <span className="sr-only"> {ui[other].langName}</span>
            </a>
          </li>
          <li>
            <a href="#contact" className="button">
              {t.contact}
            </a>
          </li>
        </ul>
        <NavMenu lang={lang} />
      </nav>
    </header>
  );
}
