'use client';

import Image from 'next/image';
import { useRef } from 'react';
import type { Project, Shot } from '@/content/projects';
import { ui } from '@/content/ui';
import type { Lang } from '@/lib/lang';

// "View designs": a native modal dialog, so Escape, the focus trap and focus return come from the browser.
// The images are lazy, so nothing downloads until the dialog opens.
export function ProjectScreens({ project, lang }: { project: Project; lang: Lang }) {
  const t = ui[lang];
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = `${project.slug}-screens-title`;
  const wide = project.shots.filter((s) => s.width > s.height);
  const tall = project.shots.filter((s) => s.width <= s.height);

  const figure = (shot: Shot, sizes: string) => (
    <figure key={shot.src}>
      <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes={sizes} />
      <figcaption className="label">{shot.caption}</figcaption>
    </figure>
  );

  return (
    <>
      <button type="button" className="button button--quiet" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        {t.viewDesigns}
        <span className="button__count" aria-hidden="true">{project.shots.length}</span>
        <span className="sr-only">
          {' '}
          {t.of} {project.name}
        </span>
      </button>
      {/* A click that lands on the dialog itself, not its content, is a click on the backdrop. */}
      <dialog ref={dialog} className="screens" aria-labelledby={titleId} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div className="screens__head">
          <div>
            <p className="label">
              {t.uxDesign} · {project.shots.length} {t.screens}
            </p>
            <h2 id={titleId}>{project.name}</h2>
          </div>
          <form method="dialog">
            <button className="button button--quiet">
              {t.close}
              <svg className="arrow" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
                <path d="M4 4l8 8M12 4l-8 8" />
              </svg>
            </button>
          </form>
        </div>
        <div className="screens__body">
          {wide.map((s) => figure(s, '(max-width: 80rem) 100vw, 76rem'))}
          {tall.length ? <div className="screens__phones">{tall.map((s) => figure(s, '(max-width: 48rem) 50vw, 20rem'))}</div> : null}
        </div>
      </dialog>
    </>
  );
}
