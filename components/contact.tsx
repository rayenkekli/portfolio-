import { site, socialLinks } from '@/content/site';
import { ui } from '@/content/ui';
import type { Lang } from '@/lib/lang';
import { Arrow } from './arrow';
import { ContactForm } from './contact-form';
import { SectionHead } from './section-head';

export function Contact({ lang }: { lang: Lang }) {
  const s = site[lang];
  const t = ui[lang];
  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <SectionHead number="03" id="contact-title" title={t.contact}>
        {t.contactAside}
      </SectionHead>
      <div className="contact__body">
        <dl className="contact__details" data-reveal>
          <div>
            <dt className="label">{t.basedIn}</dt>
            <dd>{s.city}</dd>
          </div>
          {socialLinks.length ? (
            <div>
              <dt className="label">{t.findMe}</dt>
              <dd>
                <ul className="socials">
                  {socialLinks.map((link) => (
                    <li key={link.name}>
                      <a href={link.url} className="link" target="_blank" rel="noopener noreferrer">
                        {link.name}
                        <span className="sr-only"> {t.newTab}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ) : null}
          <div>
            <dt className="label">{t.cv}</dt>
            <dd>
              <a href={s.cv} className="button button--quiet" download>
                {t.downloadCv}
                <Arrow direction="down" />
              </a>
            </dd>
          </div>
        </dl>
        <div className="contact__form" data-reveal="2">
          <ContactForm lang={lang} />
        </div>
      </div>
    </section>
  );
}
