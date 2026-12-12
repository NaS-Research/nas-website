'use client';

import {useEffect, useRef} from 'react';
import usePublicationSection from './research/usePublicationSection';

export default function LegalContents({title, sections}) {
  const navigation = useRef(null);
  const active = usePublicationSection(sections.map(section => section.id), '.legal-content');

  useEffect(() => {
    const nav = navigation.current;
    if (!nav || nav.scrollHeight <= nav.clientHeight) return;
    const link = nav.querySelector('[aria-current="location"]');
    if (!link) return;
    const bounds = nav.getBoundingClientRect();
    const current = link.getBoundingClientRect();
    if (current.top < bounds.top) nav.scrollTop += current.top - bounds.top;
    if (current.bottom > bounds.bottom) nav.scrollTop += current.bottom - bounds.bottom;
  }, [active]);

  return (
    <aside className="legal-toc">
      <p>In this document</p>
      <nav aria-label={`${title} contents`} ref={navigation}>
        {sections.map(({id, title: sectionTitle}, index) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}>
            <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            {sectionTitle}
          </a>
        ))}
      </nav>
    </aside>
  );
}
