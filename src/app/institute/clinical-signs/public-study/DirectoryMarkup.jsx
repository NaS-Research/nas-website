'use client';

import {useEffect, useId, useRef, useState} from 'react';
import CatalogMenus from '@/components/CatalogMenus';
import '@/components/member/workspace-discovery.css';
import '@/components/learn/learning-catalog.css';
import {
  clinicalFilters, directoryHref, directorySearchKey, filterGroups, findClinicalExamples, maxQueryLength,
} from './directory.mjs';

export default function DirectoryMarkup({area, type}) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(() => clinicalFilters({area, type}));
  const id = useId();
  const input = useRef(null);
  const results = useRef(null);
  const examples = findClinicalExamples(query, filters);
  const activeFilters = Object.values(filters).filter(Boolean);

  useEffect(() => {
    try {
      setQuery((sessionStorage.getItem(directorySearchKey) ?? '').slice(0, maxQueryLength));
    } catch {}
    function restoreFilters() {
      setFilters(clinicalFilters(Object.fromEntries(new URLSearchParams(location.search))));
    }
    window.addEventListener('popstate', restoreFilters);
    return () => window.removeEventListener('popstate', restoreFilters);
  }, []);

  function updateQuery(value) {
    setQuery(value);
    try {
      sessionStorage.setItem(directorySearchKey, value);
    } catch {}
  }

  function updateFilters(next) {
    setFilters(next);
    window.history.replaceState(null, '', directoryHref(next) + window.location.hash);
  }

  function clearSearch() {
    updateQuery('');
    input.current?.focus();
  }

  return (
    <div className="study-frame directory">
      <header>
        <div className="brand"><a href="/institute">NaS Institute</a></div>
        <h1>Clinical Signs</h1>
        <p className="lede">Compare typical findings with clinical signs, symptoms and medication-related effects. Each entry uses the clearest way to show what changes.</p>
      </header>
      <section className="module-catalog" aria-label="Find a clinical example">
        <div className="module-catalog__toolbar">
          <div className="module-catalog__controls">
            <CatalogMenus filterActive={activeFilters.length > 0} filterPanel={
              <div className="catalog-popover">
                {filterGroups.map(({key, label, all, options}) => (
                  <fieldset key={key}>
                    <legend>{label}</legend>
                    {['', ...options].map(option => (
                      <label key={option}>
                        <input type="radio" name={id + '-' + key} checked={filters[key] === option}
                          onChange={() => updateFilters({...filters, [key]: option})} />
                        {option || all}
                      </label>
                    ))}
                  </fieldset>
                ))}
              </div>
            } />
            {activeFilters.length > 0 && <>
              <span className="module-catalog__active-category">{activeFilters.join(' · ')}</span>
              <button className="directory-clear" type="button" onClick={event => {
                event.currentTarget.parentElement.querySelector('summary')?.focus();
                updateFilters(clinicalFilters());
              }}>Clear filters</button>
            </>}
          </div>
          <form className="learner-search" role="search" aria-label="Search the Clinical Signs directory" onSubmit={event => {
            event.preventDefault();
            if (query.trim()) results.current?.querySelector('a')?.click();
          }}>
            <label className="sr-only" htmlFor={id}>Search clinical signs</label>
            <div className="learner-search__field">
              <span className="learner-search__icon" aria-hidden="true" />
              <input id={id} ref={input} type="search" autoComplete="off" value={query}
                maxLength={maxQueryLength} placeholder="Search clinical signs" aria-controls={id + '-results'}
                onChange={event => updateQuery(event.target.value)}
                onKeyDown={event => {
                  if (event.key === 'Escape' && query && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    clearSearch();
                  }
                }} />
              {query && <button className="directory-clear" type="button" aria-label="Clear clinical signs search" onClick={clearSearch}>Clear</button>}
            </div>
          </form>
        </div>
        <div id={id + '-results'} ref={results}>
          <p className="directory-count" role="status">{examples.length} {examples.length === 1 ? 'example' : 'examples'}</p>
          {examples.map(example => (
            <a className="result-card" key={example.id} href={directoryHref(filters, example.id)}>
              <div className="result-meta">{example.region} · {example.type}</div>
              <h2>{example.title}</h2>
              <p>{example.summary}</p>
              <span className="result-action">{example.media.type === 'motion' ? 'Compare movement' : 'View example'}</span>
            </a>
          ))}
          {!examples.length && (
            <div className="result-card">
              <h2>No matching examples</h2>
              <p>Try a different search or clear the filters.</p>
              <button type="button" onClick={() => {
                updateFilters(clinicalFilters());
                clearSearch();
              }}>Reset search and filters</button>
            </div>
          )}
        </div>
      </section>
      <footer>Clinical education. Examples are schematic, not patient recordings.</footer>
    </div>
  );
}
