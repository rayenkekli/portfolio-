import { site } from '@/content/site';
import { ui } from '@/content/ui';
import type { Lang } from '@/lib/lang';
import { httpsUrl } from '@/lib/links';
import { SectionHead } from './section-head';

export function About({ lang }: { lang: Lang }) {
  const s = site[lang];
  const t = ui[lang];
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <SectionHead number="02" id="about-title" title={t.about}>
        {t.aboutAside}
      </SectionHead>
      <ul className="entries">
        {s.about.map((entry) => (
          <li key={entry.title} className="entry" data-reveal>
            <p className="entry__when label">{entry.when}</p>
            <h3>{entry.title}</h3>
            <p className="entry__text">
              {entry.text}
              {entry.link && httpsUrl(entry.link.url) ? (
                <>
                  {' '}
                  <a href={entry.link.url} className="link" target="_blank" rel="noopener noreferrer">
                    {entry.link.label}
                    <span className="sr-only"> {t.newTab}</span>
                  </a>
                </>
              ) : null}
            </p>
          </li>
        ))}
        <li className="entry" data-reveal>
          <p className="entry__when label">{t.toolkit}</p>
          <h3>{t.toolkitTitle}</h3>
          <div className="entry__text">
            <ul className="skills">
              {s.skills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
            <p className="muted">
              {t.speaks} {s.languages}.
            </p>
          </div>
        </li>
      </ul>
    </section>
  );
}
