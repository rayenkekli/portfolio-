'use client';

import { useRef } from 'react';
import { ui } from '@/content/ui';
import type { Lang } from '@/lib/lang';

// Phone-only menu. <details> works without JavaScript; the script only closes it after a link is chosen.
export function NavMenu({ lang }: { lang: Lang }) {
  const t = ui[lang];
  const menu = useRef<HTMLDetailsElement>(null);
  const close = () => menu.current?.removeAttribute('open');
  return (
    <details className="nav__menu" ref={menu}>
      <summary>{t.menu}</summary>
      <ul>
        <li>
          <a href="#projects" onClick={close}>
            {t.projects}
          </a>
        </li>
        <li>
          <a href="#about" onClick={close}>
            {t.about}
          </a>
        </li>
        <li>
          <a href="#contact" onClick={close}>
            {t.contact}
          </a>
        </li>
      </ul>
    </details>
  );
}
