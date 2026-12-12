'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { discoverLearning } from '@/lib/member/learning-discovery.mjs';
import { MAX_QUERY_LENGTH } from '@/lib/site-search/engine.mjs';

export default function WorkspaceDiscovery({ index, activePath, Link }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const id = useId();
  const input = useRef(null);
  const search = useRef(null);
  const results = useRef(null);
  const topics = open ? discoverLearning(index, query, '', activePath) : [];

  useEffect(() => {
    if (!open) return;
    const closeOutside = event => {
      if (!search.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  function handleKeys(event) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      input.current?.focus();
      setOpen(false);
    }
    if (!['ArrowDown', 'ArrowUp'].includes(event.key) || !open) return;
    const links = Array.from(results.current?.querySelectorAll('a') || []);
    if (!links.length) return;
    const active = links.indexOf(document.activeElement);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const next = active === -1 && step < 0 ? links.length - 1 : active + step;
    event.preventDefault();
    (links[next] || input.current)?.focus();
  }

  return (
    <section className="learner-discovery" aria-label="Find a learning topic">
      <div className="learner-discovery__catalog" ref={search} onKeyDown={handleKeys} onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}>
        <form className="learner-search" role="search" aria-label="Find learning topics" onSubmit={event => {
          event.preventDefault();
          if (open) results.current?.querySelector('a')?.click();
          else setOpen(true);
        }}>
          <label htmlFor={id} className="sr-only">Search learning topics</label>
          <div className="learner-search__field">
            <span className="learner-search__icon" aria-hidden="true" />
            <input id={id} ref={input} type="search" autoComplete="off" value={query} maxLength={MAX_QUERY_LENGTH}
              placeholder="Search learning topics" aria-controls={id + '-results'}
              onFocus={() => setOpen(true)} onClick={() => setOpen(true)}
              onChange={event => { setQuery(event.target.value); setOpen(true); }} />
            {query && <button type="button" aria-label="Clear search" onClick={() => {
              setQuery('');
              setOpen(true);
              input.current?.focus();
            }}>Clear</button>}
          </div>
        </form>
        <div id={id + '-results'} ref={results} className="learner-search__popup" hidden={!open}>
          <p className={topics.length ? 'sr-only' : 'learner-results-status'} role="status">
            {open && (topics.length ? `${topics.length} ${topics.length === 1 ? 'topic' : 'topics'}` :
              'No topics match. Try another search.')}
          </p>
          {topics.length > 0 && <ul className="learner-topics" aria-label={query.trim() ? 'Matching topics' : 'Suggested topics'}>
            {topics.map(topic => (
              <li key={topic.href}>
                <Link href={topic.href} className="learner-topic-card" onClick={() => setOpen(false)}>
                  <strong>{topic.title}</strong>
                  <span className="learner-arrow" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>}
        </div>
      </div>
    </section>
  );
}
