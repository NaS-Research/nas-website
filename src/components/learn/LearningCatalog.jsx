'use client';

import Image from 'next/image';
import Link from 'next/link';
import {useEffect, useId, useRef, useState} from 'react';
import {orderLearningEntries} from '@/lib/learningCatalogOrder.mjs';
import {MAX_QUERY_LENGTH} from '@/lib/site-search/engine.mjs';
import '@/components/member/workspace-discovery.css';
import './learning-catalog.css';

export default function LearningCatalog({entries, syncUrl = false}) {
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('');
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const id = useId();
  const input = useRef(null);
  const categoryToggle = useRef(null);
  const results = useRef(null);
  const categoryCounts = new Map();
  for (const {subject: category} of entries) {
    if (category) categoryCounts.set(category, (categoryCounts.get(category) || 0) + 1);
  }
  const categories = [...categoryCounts].sort(([a], [b]) => a.localeCompare(b, 'en', {sensitivity: 'base'}));
  const modules = orderLearningEntries(entries, {query, subject});

  useEffect(() => {
    if (!syncUrl) return;
    function restoreFilters() {
      const params = new URLSearchParams(window.location.search);
      const requestedSubject = params.get('subject');
      const category = requestedSubject === 'Pulmonary Conditions' ? 'Respiratory' : requestedSubject;
      setQuery(params.get('q')?.slice(0, MAX_QUERY_LENGTH) || '');
      setSubject(entries.some(entry => entry.subject === category) ? category : '');
    }
    restoreFilters();
    window.addEventListener('popstate', restoreFilters);
    return () => window.removeEventListener('popstate', restoreFilters);
  }, [entries, syncUrl]);

  function updateFilters(nextQuery, nextSubject) {
    setQuery(nextQuery);
    setSubject(nextSubject);
    if (!syncUrl) return;
    const url = new URL(window.location.href);
    if (nextQuery.trim()) url.searchParams.set('q', nextQuery.trim());
    else url.searchParams.delete('q');
    if (nextSubject) url.searchParams.set('subject', nextSubject);
    else url.searchParams.delete('subject');
    if (url.href !== window.location.href) window.history.replaceState(null, '', url);
  }

  function chooseCategory(category) {
    updateFilters(query, category);
    if (categoriesOpen) setCategoriesOpen(false);
  }

  function dismissCategories(event) {
    if (event.key !== 'Escape' || event.nativeEvent.isComposing || !categoriesOpen) return;
    event.preventDefault();
    setCategoriesOpen(false);
    categoryToggle.current?.focus();
  }

  function clearSearch() {
    updateFilters('', subject);
    input.current?.focus();
  }

  function handleKeys(event) {
    if (event.defaultPrevented || event.nativeEvent.isComposing || (event.target !== input.current && !results.current?.contains(event.target))) return;
    if (event.key === 'Escape' && query) {
      event.preventDefault();
      clearSearch();
    }
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    const links = Array.from(results.current?.querySelectorAll('a') || []);
    if (!links.length) return;
    const active = links.indexOf(document.activeElement);
    if (active === -1 && event.target !== input.current) return;
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const next = active === -1 && step < 0 ? links.length - 1 : active + step;
    event.preventDefault();
    (links[next] || input.current)?.focus();
  }

  return (
    <section className="learning-library learner-discovery" aria-label="Browse available modules" onKeyDown={handleKeys}>
      <form className="learner-search" role="search" aria-label="Search published modules" onSubmit={event => {
        event.preventDefault();
        if (query.trim()) results.current?.querySelector('a')?.click();
      }}>
        <label htmlFor={id} className="sr-only">Search modules</label>
        <div className="learner-search__field">
          <span className="learner-search__icon" aria-hidden="true" />
          <input id={id} ref={input} type="search" autoComplete="off" value={query} maxLength={MAX_QUERY_LENGTH}
            placeholder="Search modules" aria-controls={id + '-results'}
            onChange={event => updateFilters(event.target.value, subject)} />
          {query && <button type="button" aria-label="Clear module search" onClick={clearSearch}>Clear</button>}
        </div>
      </form>
      {categories.length > 0 && (
        <div className="learning-library__filters" role="group" aria-label="Filter modules by category" onKeyDown={dismissCategories}>
          <div className="learning-library__filter-bar">
            <button type="button" aria-pressed={!subject} aria-controls={id + '-results'}
              onClick={() => chooseCategory('')}>All modules</button>
            <button ref={categoryToggle} type="button" className={subject ? 'learning-library__category-current' : undefined}
              aria-label={subject ? `Browse categories, ${subject} selected` : undefined}
              aria-expanded={categoriesOpen} aria-controls={id + '-categories'} onClick={() => setCategoriesOpen(open => !open)}>
              {subject || 'Browse categories'} <span aria-hidden="true">⌄</span>
            </button>
          </div>
          <div id={id + '-categories'} hidden={!categoriesOpen}>
            <ul className="learning-library__category-list" aria-label="Categories A to Z">
              {categories.map(([category, count]) => (
                <li key={category}>
                  <button type="button" aria-pressed={subject === category} aria-controls={id + '-results'}
                    aria-label={`${category}, ${count} ${count === 1 ? 'module' : 'modules'}`}
                    onClick={() => {
                      chooseCategory(category);
                      categoryToggle.current?.focus();
                    }}>
                    <span>{category}</span><span className="learning-library__category-count" aria-hidden="true">{count}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      <div id={id + '-results'} ref={results}>
        <p className={modules.length ? 'sr-only' : 'learner-results-status'} role="status">
          {modules.length ? `${modules.length} ${modules.length === 1 ? 'module' : 'modules'}` :
            entries.length ? 'No modules match. Try a different search or select All modules.' : 'No modules are available yet.'}
        </p>
        {modules.length > 0 && (
          <ul className="learning-module-grid" aria-label="Published modules">
            {modules.map(({href, title, subject, description, detail, cover}) => (
              <li key={href}>
                <Link href={href} className={cover ? 'learning-module-link' : 'learning-module-link learning-module-link--text'}>
                  {cover && <span className="learning-module-cover" aria-hidden="true">
                    <Image src={cover.src} alt="" width={cover.width} height={cover.height} sizes="(max-width: 630px) 88px, 176px" />
                  </span>}
                  <div className="learning-module-copy">
                    <span className="learning-module-subject">{subject}</span>
                    <h3>{title}</h3>
                    <p>{description}</p>
                    <span className="learning-module-detail">{detail}</span>
                  </div>
                  <span className="learning-module-arrow" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
