'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { discoverLearning } from '@/lib/member/learning-discovery.mjs';
import { MAX_QUERY_LENGTH } from '@/lib/site-search/engine.mjs';
import './workspace-discovery.css';

export default function WorkspaceDiscovery({
  index, children, queryParam, label = 'Search learning topics', placeholder = label,
}) {
  const [query, setQuery] = useState('');
  const id = useId();
  const input = useRef(null);
  const results = useRef(null);
  const searching = Boolean(query.trim());
  const topics = searching ? discoverLearning(index, query) : [];

  useEffect(() => {
    if (!queryParam) return;
    function restoreQuery() {
      const value = new URLSearchParams(window.location.search).get(queryParam);
      setQuery(value?.slice(0, MAX_QUERY_LENGTH) || '');
    }
    restoreQuery();
    window.addEventListener('popstate', restoreQuery);
    return () => window.removeEventListener('popstate', restoreQuery);
  }, [queryParam]);

  function updateQuery(value) {
    setQuery(value);
    if (!queryParam) return;
    const url = new URL(window.location.href);
    if (value.trim()) url.searchParams.set(queryParam, value.trim());
    else url.searchParams.delete(queryParam);
    if (url.href !== window.location.href) window.history.replaceState(null, '', url);
  }

  function clearSearch() {
    updateQuery('');
    input.current?.focus();
  }

  function handleKeys(event) {
    if (!searching || event.nativeEvent.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      clearSearch();
    }
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    const links = Array.from(results.current?.querySelectorAll('a') || []);
    const active = links.indexOf(document.activeElement);
    if (!links.length || (event.target !== input.current && active === -1)) return;
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const next = active === -1 && step < 0 ? links.length - 1 : active + step;
    event.preventDefault();
    (links[next] || input.current)?.focus();
  }

  return (
    <div className="learner-discovery" onKeyDown={handleKeys}>
      <form className="learner-search" role="search" aria-label={label} onSubmit={event => {
        event.preventDefault();
        results.current?.querySelector('a')?.click();
      }}>
        <label htmlFor={id} className="sr-only">{label}</label>
        <div className="learner-search__field">
          <span className="learner-search__icon" aria-hidden="true" />
          <input id={id} ref={input} type="search" autoComplete="off" value={query} maxLength={MAX_QUERY_LENGTH}
            placeholder={placeholder} aria-controls={id + '-results'}
            onChange={event => updateQuery(event.target.value)} />
          {query && <button type="button" aria-label="Clear search" onClick={clearSearch}>Clear</button>}
        </div>
      </form>
      <div id={id + '-results'} ref={results} className="learner-search__results">
        <p className={searching && !topics.length ? 'learner-results-status' : 'sr-only'} role="status">
          {searching && (topics.length ? `${topics.length} ${topics.length === 1 ? 'topic' : 'topics'}` :
            'No topics match. Try another search.')}
        </p>
        {topics.length > 0 && <ul className="learner-topics" aria-label="Matching topics">
          {topics.map(topic => (
            <li key={topic.href}>
              <Link href={topic.href} className="learner-topic-card">
                <span className="learner-topic-card__copy">
                  <strong>{topic.title}</strong>
                  {topic.description && <span>{topic.description}</span>}
                </span>
                <span className="learner-arrow" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>}
      </div>
      <div hidden={searching}>{children}</div>
    </div>
  );
}
