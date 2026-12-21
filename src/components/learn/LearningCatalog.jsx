'use client';

import ModuleCover from "./ModuleCover";
import Link from 'next/link';
import CatalogMenus, {catalogSortOptions} from '@/components/CatalogMenus';
import CatalogLayoutSwitcher, {catalogPageSizes} from '@/components/CatalogLayoutSwitcher';
import {useEffect, useId, useRef, useState} from 'react';
import {instituteSignInHref} from '@/lib/auth/institute-access.mjs';
import {orderLearningEntries} from '@/lib/learningCatalogOrder.mjs';
import {MAX_QUERY_LENGTH} from '@/lib/site-search/engine.mjs';
import '@/components/member/workspace-discovery.css';
import '@/components/research/publication-artwork.css';
import './learning-catalog.css';

const allCategories = 'All categories';
const searchSortOptions = [['relevance', 'Relevance'], ...catalogSortOptions];
const coverSizes = {
  grid: '(min-width: 70rem) 33vw, (min-width: 48rem) 50vw, 100vw',
  compact: '(max-width: 767px) 60px, 76px',
  preview: '(max-width: 767px) 35vw, 40vw',
};

export default function LearningCatalog({entries, syncUrl = false}) {
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('');
  const [sort, setSort] = useState('');
  const [view, setView] = useState('grid');
  const [limit, setLimit] = useState(catalogPageSizes.grid);
  const id = useId();
  const input = useRef(null);
  const results = useRef(null);
  const categories = [...new Set(entries.map(entry => entry.subject).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'en', {sensitivity: 'base'}));
  const searching = Boolean(query.trim());
  const activeSort = sort || (searching ? 'relevance' : 'newest');
  const modules = orderLearningEntries(entries, {query, subject, sort: activeSort});

  useEffect(() => {
    if (!syncUrl) return;
    function restoreFilters() {
      const params = new URLSearchParams(window.location.search);
      const requestedSubject = params.get('subject');
      const category = requestedSubject === 'Pulmonary Conditions' ? 'Respiratory' : requestedSubject;
      const requestedSort = params.get('sort');
      setSort(catalogSortOptions.some(([value]) => value === requestedSort) ? requestedSort : '');
      setQuery(params.get('q')?.slice(0, MAX_QUERY_LENGTH) || '');
      setSubject(entries.some(entry => entry.subject === category) ? category : '');
    }
    restoreFilters();
    window.addEventListener('popstate', restoreFilters);
    return () => window.removeEventListener('popstate', restoreFilters);
  }, [entries, syncUrl]);

  function updateFilters(nextQuery, nextSubject, nextSort = sort) {
    setQuery(nextQuery);
    setSubject(nextSubject);
    setSort(nextSort);
    setLimit(catalogPageSizes[view]);
    if (!syncUrl) return;
    const url = new URL(window.location.href);
    if (nextQuery.trim()) url.searchParams.set('q', nextQuery.trim());
    else url.searchParams.delete('q');
    if (nextSubject) url.searchParams.set('subject', nextSubject);
    else url.searchParams.delete('subject');
    if (nextSort) url.searchParams.set('sort', nextSort);
    else url.searchParams.delete('sort');
    if (url.href !== window.location.href) window.history.replaceState(null, '', url);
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
    <section className="module-catalog learner-discovery" aria-label="Browse available modules" onKeyDown={handleKeys}>
      <div className="module-catalog__toolbar">
        {entries.length > 0 && (
          <div className="module-catalog__controls">
            <CatalogMenus filterLabel="Module category" allLabel={allCategories} filterOptions={categories}
              filter={subject || allCategories} onFilter={value => updateFilters(query, value === allCategories ? '' : value)}
              sort={activeSort} sortOptions={searching ? searchSortOptions : catalogSortOptions}
              onSort={value => updateFilters(query, subject, value === 'relevance' ? '' : value)} />
            {subject && <span className="module-catalog__active-category">{subject}</span>}
          </div>
        )}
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
        <CatalogLayoutSwitcher label="Module layout" view={view} onChange={nextView => {
          setView(nextView);
          setLimit(catalogPageSizes[nextView]);
        }} />
      </div>
      <div id={id + '-results'} ref={results}>
        <p className={modules.length ? 'sr-only' : 'learner-results-status'} role="status">
          {modules.length ? `${modules.length} ${modules.length === 1 ? 'module' : 'modules'}` :
            entries.length ? 'No modules match. Try a different search or select All categories.' : 'No modules are available yet.'}
        </p>
        {modules.length > 0 && (
          <ul className={`module-catalog__results research-results research-results--${view}`} aria-label="Published modules">
            {modules.slice(0, limit).map(({href, title, subject, description, detail, cover}) => (
              <li key={href}>
                <Link href={href} className={cover ? 'research-result' : 'research-result module-catalog__result--text'}>
                  {cover && (
                    <div className="publication-artwork" aria-hidden="true">
                      <div className="publication-artwork__frame">
                        <ModuleCover cover={cover} alt="" sizes={coverSizes[view]} />
                      </div>
                    </div>
                  )}
                  <div className="research-result__meta"><span>{subject}</span></div>
                  <div className="research-result__content">
                    <p className="research-result__type">{detail}</p>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {limit < modules.length && (
          <div className="research-load-more">
            <button type="button" onClick={() => setLimit(current => current + catalogPageSizes[view])}>Load more</button>
          </div>
        )}
      </div>
    </section>
  );
}

export function LearningModuleCards({modules, guestPreview = false}) {
 return (
  <ul className="learning-module-grid" aria-label="Published modules">
    {modules.map(({href, title, subject, description, detail, cover}) => (
      <li key={href}>
        <Link href={guestPreview ? instituteSignInHref(href) : href} className={cover ? 'learning-module-link' : 'learning-module-link learning-module-link--text'}>
          {cover && <span className="learning-module-cover" aria-hidden="true">
            {guestPreview && cover.guestSrc
              ? <img src={cover.guestSrc} alt="" loading="lazy" width="88" height="88"/>
              : <ModuleCover cover={cover} alt="" sizes="(max-width: 630px) 88px, 128px" />}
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
 );
}
