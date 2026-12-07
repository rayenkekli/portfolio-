import { projects } from '@/content/projects';
import { ui } from '@/content/ui';
import type { Lang } from '@/lib/lang';
import { ProjectCard } from './project-card';
import { SectionHead } from './section-head';

export function Projects({ lang }: { lang: Lang }) {
  const t = ui[lang];
  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <SectionHead number="01" id="projects-title" title={t.projects}>
        {t.projectsAside}
      </SectionHead>
      <div className="projects">
        {projects[lang].map((project, i) => (
          <ProjectCard key={project.slug} project={project} index={i} lang={lang} />
        ))}
      </div>
    </section>
  );
}
