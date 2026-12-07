import Image from 'next/image';
import { site } from '@/content/site';
import { ui } from '@/content/ui';
import type { Lang } from '@/lib/lang';
import { Arrow } from './arrow';

const vars = (i: number) => ({ '--i': i }) as React.CSSProperties;

// Hyphenated words ("full-stack") stay whole instead of breaking at the hyphen.
const keepHyphenated = (text: string) =>
  text.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span className="nowrap" key={i}>{part}</span> : part));

export function Hero({ lang }: { lang: Lang }) {
  const s = site[lang];
  const t = ui[lang];
  const [first, ...rest] = s.name.split(' ');
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__stage">
        <p className="hero__status" data-rise style={vars(0)}>
          <span className="dot" aria-hidden="true" />
          {s.availability}
        </p>

        {/* Each line slides up out of its own mask. The space between the spans keeps the name one phrase. */}
        <h1 id="hero-title" className="hero__name">
          <span className="hero__line">
            <span style={vars(1)}>{first}</span>
          </span>{' '}
          <span className="hero__line hero__line--end">
            <span style={vars(2)}>{rest.join(' ')}</span>
          </span>
        </h1>

        {/* The photo's own proportions (content/site.ts) size the frame, so a new photo needs no CSS change. */}
        <figure className="hero__portrait" style={{ aspectRatio: `${s.portrait.width} / ${s.portrait.height}` }}>
          <Image
            src={s.portrait.src}
            alt={s.portrait.alt}
            width={s.portrait.width}
            height={s.portrait.height}
            sizes="(max-width: 47.99rem) 340px, 560px"
            priority
          />
        </figure>

        <p className="hero__statement" data-rise style={vars(3)}>
          {keepHyphenated(s.statement)}
        </p>
        <div className="hero__cta" data-rise style={vars(4)}>
          <a href="#projects" className="button button--quiet">
            {t.seeProjects}
            <Arrow direction="down" />
          </a>
          <a href={s.cv} className="button button--quiet" download>
            {t.downloadCv}
            <Arrow direction="down" />
          </a>
        </div>
      </div>

      <dl className="hero__facts" data-rise style={vars(5)}>
        {s.facts.map((fact) => (
          <div key={fact.label}>
            <dt className="label">{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
