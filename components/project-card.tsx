import type { Project } from '@/content/projects';
import { ui } from '@/content/ui';
import type { Lang } from '@/lib/lang';
import { httpsUrl } from '@/lib/links';
import { Arrow } from './arrow';
import { ProjectScreens } from './project-screens';

export function ProjectCard({ project, index, lang }: { project: Project; index: number; lang: Lang }) {
  const t = ui[lang];
  const demo = httpsUrl(project.demoUrl);
  const source = httpsUrl(project.sourceUrl);
  return (
    <article className="project" aria-labelledby={`${project.slug}-title`} data-reveal>
      <p className="project__index label" aria-hidden="true">
        {String(index + 1).padStart(2, '0')}
      </p>
      <div className="project__head">
        <h3 id={`${project.slug}-title`}>{project.name}</h3>
        <p className="project__descriptor">{project.descriptor}</p>
      </div>
      <div className="project__body">
        <p className="label">
          {project.kind === 'client' ? t.kindClient : t.kindProduct} <span aria-hidden="true">·</span> {project.year}
        </p>
        <p className="project__summary">{project.summary}</p>
        <p className="project__stack">
          <span className="sr-only">{t.builtWith}</span>
          {project.stack.join(' · ')}
        </p>
        <div className="project__actions">
          {project.shots.length ? <ProjectScreens project={project} lang={lang} /> : null}
          {demo ? (
            <a href={demo} className="button" target="_blank" rel="noopener noreferrer">
              {t.liveDemo}
              <Arrow />
              <span className="sr-only">
                {' '}
                {t.of} {project.name} {t.newTab}
              </span>
            </a>
          ) : (
            <p className="soon">{t.soon}</p>
          )}
          {source ? (
            <a href={source} className="button button--quiet" target="_blank" rel="noopener noreferrer">
              {t.sourceCode}
              <Arrow />
              <span className="sr-only">
                {' '}
                {t.of} {project.name} {t.newTab}
              </span>
            </a>
          ) : null}
        </div>
        <details className="project__study">
          <summary className="link">
            {t.readCaseStudy}
            <span className="sr-only">
              {' '}
              {t.of} {project.name}
            </span>
          </summary>
          <dl>
            {project.caseStudy.map((part) => (
              <div key={part.label}>
                <dt className="label">{part.label}</dt>
                <dd>{part.text}</dd>
              </div>
            ))}
          </dl>
        </details>
      </div>
    </article>
  );
}
