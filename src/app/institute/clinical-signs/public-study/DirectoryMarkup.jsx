'use client';

import {useEffect, useId, useRef, useState} from 'react';
import Image from 'next/image';
import GazePreview from './GazePreview';
import CatalogMenus, {catalogSortOptions} from '@/components/CatalogMenus';
import CatalogLayoutSwitcher, {catalogPageSizes} from '@/components/CatalogLayoutSwitcher';
import '@/components/member/workspace-discovery.css';
import '@/components/learn/learning-catalog.css';
import {
  clinicalFilters, directoryHref, directorySearchKey, filterGroups, findClinicalExamples, maxQueryLength,
} from './directory.mjs';

const layoutKey = 'nas-clinical-signs-layout-v1';
const orderKey = 'nas-clinical-signs-order-v1';

// Use the same artwork as the cases without loading a second viewer or rig.
function CaseArtwork({media, eager, view}) {
  const loading = eager ? 'eager' : 'lazy';
  if (media.rig === 'frontal-two-eye-pivots') {
    return <GazePreview loading={loading}/>;
  }
  if (media.type !== 'comparison') return null;
  const subject = media.views.at(-1);
  if (media.angles) return <div className="case-preview case-ankle" aria-hidden="true">
    <Image src={media.cover ?? subject.asset} width={media.coverWidth ?? media.width} height={media.coverHeight ?? media.height} alt="" loading={loading} unoptimized/>
  </div>;
  return <div className="case-preview case-wrist" aria-hidden="true">
    <Image src={subject.asset} width={1280} height={1440} alt="" loading={loading}
      sizes={view === 'compact' ? '230px' : '(max-width: 720px) 138vw, (max-width: 1200px) 68vw, 900px'}/>
  </div>;
}

function savePreference(key, value) {
  try { sessionStorage.setItem(key, value); } catch {}
}

export default function DirectoryMarkup({area, type, initialQuery=''}) {
  const [view, setView] = useState('grid');
  const [sort, setSort] = useState('newest');
  const [query, setQuery] = useState(initialQuery);
  const [filters, setFilters] = useState(() => clinicalFilters({area, type}));
  const id = useId();
  const input = useRef(null);
  const results = useRef(null);
  const toolbar = useRef(null);
  const examples = findClinicalExamples(query, filters, sort);
  const activeFilters = Object.values(filters).filter(Boolean);

  useEffect(() => {
    try {
      const layout = sessionStorage.getItem(layoutKey);
      const order = sessionStorage.getItem(orderKey);
      if (Object.hasOwn(catalogPageSizes, layout)) setView(layout);
      if (catalogSortOptions.some(([key]) => key === order)) setSort(order);
      if(!initialQuery) setQuery((sessionStorage.getItem(directorySearchKey) ?? '').slice(0, maxQueryLength));
    } catch {}
    function restoreFilters() {
      setFilters(clinicalFilters(Object.fromEntries(new URLSearchParams(location.search))));
    }
    window.addEventListener('popstate', restoreFilters);
    return () => window.removeEventListener('popstate', restoreFilters);
  }, [initialQuery]);

  function updateQuery(value) {
    setQuery(value);
    const url=new URL(window.location.href);
    if (url.searchParams.has('q')) {
      url.searchParams.delete('q');
      window.history.replaceState(window.history.state,'',url);
    }
    savePreference(directorySearchKey, value);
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
        <div className="module-catalog__toolbar" ref={toolbar}>
          <div className="module-catalog__controls">
            <CatalogMenus sort={sort} onSort={value => {
              setSort(value);
              savePreference(orderKey, value);
            }} filterActive={activeFilters.length > 0} filterPanel={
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
          </div>
          <form className="learner-search" role="search" aria-label="Search the Clinical Signs directory" onSubmit={event => {
            event.preventDefault();
            if (query.trim()) results.current?.querySelector('a')?.click();
          }}>
            <label className="sr-only" htmlFor={id}>Search clinical signs</label>
            <div className="learner-search__field">
              <span className="learner-search__icon" aria-hidden="true" />
              <input id={id} ref={input} type="search" autoComplete="off" value={query}
                maxLength={maxQueryLength} placeholder="Search" aria-controls={id + '-results'}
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
          <CatalogLayoutSwitcher label="Clinical Signs layout" view={view} onChange={value => {
            setView(value);
            savePreference(layoutKey, value);
          }}/>
        </div>
        {activeFilters.length > 0 && <div className="directory-filters">
          <span>{activeFilters.join(' · ')}</span>
          <button className="directory-clear" type="button" onClick={() => {
            toolbar.current?.querySelector('summary')?.focus();
            updateFilters(clinicalFilters());
          }}>Clear filters</button>
        </div>}
        <div id={id + '-results'} ref={results}>
          <p className={query.trim() || activeFilters.length ? 'directory-count' : 'sr-only'} role="status">{examples.length} {examples.length === 1 ? 'example' : 'examples'}</p>
          <div className="case-grid" data-layout={view}>
            {examples.map((example, index) => (
              <a className="case-link" key={example.id} href={directoryHref(filters, example.id)}>
                <CaseArtwork view={view} media={example.media} eager={index < 2} />
                <div className="case-copy">
                  <div className="case-region">{example.region} · {example.system}</div>
                  <h2>{example.title}</h2>
                  <p>{example.summary}</p>
                </div>
                {!example.media.angles && <svg className="case-arrow" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none"
                  stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 12h16m-7-7 7 7-7 7"/>
                </svg>}
              </a>
            ))}
          </div>
          {!examples.length && (
            <div className="result-card">
              {!activeFilters.length && query.trim().toLowerCase()==='withdrawal reflex' ? <>
                <h2>Withdrawal reflex</h2>
                <p>A protective movement away from a potentially harmful stimulus. The movement alone cannot tell you how much pain someone feels.</p>
                <a className="nas-text-link" href="/learn/withdrawal-reflex#withdrawal">Explore the spinal circuit in The Withdrawal Reflex →</a>
              </> : <><h2>No matching examples</h2>
              <p>Try a different search or clear the filters.</p></>}
              <button type="button" onClick={() => {
                updateFilters(clinicalFilters());
                clearSearch();
              }}>Reset search and filters</button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
