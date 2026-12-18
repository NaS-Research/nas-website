'use client';

import {useEffect, useId, useRef, useState} from 'react';
import Image from 'next/image';
import assets from './adult-media.json';
import {displacement} from './motion.mjs';
import CatalogMenus from '@/components/CatalogMenus';
import '@/components/member/workspace-discovery.css';
import '@/components/learn/learning-catalog.css';
import {
  clinicalFilters, directoryHref, directorySearchKey, filterGroups, findClinicalExamples, maxQueryLength,
} from './directory.mjs';

// Match the study's schematic cycle without starting WebGL or autoplay.
const trace = Array.from({length: 241}, (_, x) =>
  x + ',' + (18 - 14 * displacement((x % 80) / 80)).toFixed(2)
).join(' ');

function ComparisonPreview({media, eager}) {
  if (media.rig === 'frontal-two-eye-pivots') {
    return <div className="case-preview gaze-preview" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={assets['front.webp']} width="1800" height="2160" alt="" loading={eager ? 'eager' : 'lazy'}/>
      <div>
        <span>Right-beating jerk</span>
        <svg viewBox="0 0 240 36" preserveAspectRatio="none">
          <polyline points={trace} fill="none" stroke="currentColor" strokeWidth="1.6" vectorEffect="non-scaling-stroke"/>
        </svg>
      </div>
    </div>;
  }
  if (media.type !== 'comparison') return null;
  return (
    <div className="case-preview" aria-hidden="true">
      {media.views.map(({label, asset}) => (
        <div className="case-view" key={asset}>
          <span>{label}</span>
          <div className="case-image">
            <Image src={asset} alt="" fill loading={eager ? "eager" : "lazy"} sizes="(max-width: 720px) 46vw, (max-width: 1152px) 23vw, 270px"/>
          </div>
        </div>
      ))}
    </div>
  );
}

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
        <p className="lede">Explore changes in appearance and movement.</p>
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
          <p className="directory-count sr-only" role="status">{examples.length} {examples.length === 1 ? 'example' : 'examples'}</p>
          <div className="case-grid">
            {examples.map((example, index) => (
              <a className="case-link" key={example.id} href={directoryHref(filters, example.id)}>
                <ComparisonPreview media={example.media} eager={index < 2} />
                <div className="case-copy">
                  <div className="case-region">{example.region} · {example.system}</div>
                  <h2>{example.title}</h2>
                  <p>{example.summary}</p>
                  <span>{example.media.type === 'motion' ? 'Explore movement' : 'Compare skin'}</span>
                </div>
              </a>
            ))}
          </div>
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
      <footer>These teaching models illustrate selected examples. Actual findings vary.</footer>
    </div>
  );
}
