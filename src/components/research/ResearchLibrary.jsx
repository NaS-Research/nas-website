"use client";

import PublicationArtwork from "./PublicationArtwork";
import "./publication-artwork.css";
import Link from "next/link";
import CatalogMenus from "@/components/CatalogMenus";
import { useEffect, useMemo, useState } from "react";

import { matchesResearchType, researchTypeGroup, researchAreaGroup } from "@/data/researchTaxonomy.mjs";

const viewPageSizes = { grid: 6, compact: 7, preview: 3 };

export default function ResearchLibrary({ items, types, initialArea = "All areas", initialType = "All" }) {
  const validType = value => types.includes(researchTypeGroup(value)) ? researchTypeGroup(value) : "All";
  const validArea = value => items.some(item => item.area === researchAreaGroup(value)) ? researchAreaGroup(value) : "All areas";
  const [activeType, setActiveType] = useState(() => validType(initialType));
  const [area, setArea] = useState(() => validArea(initialArea));
  const [sort, setSort] = useState("newest");
  const [query, setQuery] = useState("");
  const [view, setView] = useState("grid");

  const [limit, setLimit] = useState(6);
  useEffect(() => {
    setActiveType(validType(initialType)); setArea(validArea(initialArea)); setLimit(viewPageSizes[view]);
  }, [initialType, initialArea]);
  useEffect(() => {
    const restore = () => { const p = new URLSearchParams(window.location.search); setActiveType(validType(p.get('type'))); setArea(validArea(p.get('area'))); setLimit(viewPageSizes[view]); };
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [items, types, view]);
  const updateURL = (type, nextArea) => {
    const url = new URL(window.location.href);
    type === 'All' ? url.searchParams.delete('type') : url.searchParams.set('type', type);
    nextArea === 'All areas' ? url.searchParams.delete('area') : url.searchParams.set('area', nextArea);
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  };

  const change = (setter, value) => { setter(value); setLimit(viewPageSizes[view]); if (setter === setActiveType) updateURL(value, area); if (setter === setArea) updateURL(activeType, value); };
  const areas = [...new Set(items.map((item) => item.area))].sort();

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return items
      .filter((item) => matchesResearchType(item, activeType))
      .filter((item) => area === "All areas" || item.area === area)
      .filter((item) =>
        !normalizedQuery ||
        `${item.title} ${item.abstract} ${item.area} ${item.type}`
          .toLowerCase()
          .includes(normalizedQuery)
      )
      .sort((a, b) => {
        if (sort === "oldest") return a.dateISO.localeCompare(b.dateISO);
        if (sort === "title") return a.title.localeCompare(b.title);
        if (sort === "title-desc") return b.title.localeCompare(a.title);
        return b.dateISO.localeCompare(a.dateISO);
      });
  }, [activeType, area, items, query, sort]);

  const clearFilters = () => {
    updateURL("All", "All areas");
    setActiveType("All");
    setArea("All areas");
    setQuery("");
    setLimit(viewPageSizes[view]);
  };

  return (
    <div className="research-library">
      <div className="research-tabs" role="group" aria-label="Research content types">
        {types.map((type) => (
          <button
            key={type}
            type="button"

            aria-pressed={researchTypeGroup(activeType) === type}
            className={researchTypeGroup(activeType) === type ? "is-active" : ""}
            onClick={() => change(setActiveType, type)}
          >
            {type}
          </button>
        ))}
      </div>

      <div className="research-toolbar research-toolbar--minimal">
        <CatalogMenus filterLabel="Research area" allLabel="All areas" filterOptions={areas}
          filter={area} onFilter={value => change(setArea, value)}
          sort={sort} onSort={value => change(setSort, value)} />
        <label className="research-search"><span className="sr-only">Search research</span><span aria-hidden="true">⌕</span><input type="search" value={query} onChange={event => change(setQuery, event.target.value)} placeholder="Search" /></label>
        <div className="research-layout-icons" role="group" aria-label="Publication layout">
          {[{id: "grid", label: "Cards", path: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z"}, {id: "compact", label: "Compact", path: "M3 5h18 M3 12h18 M3 19h18"}, {id: "preview", label: "Preview", path: "M3 3h18v18H3z M3 14h18 M7 18h10"}].map(option => <button key={option.id} type="button" title={option.label} aria-label={option.label} aria-pressed={view === option.id} onClick={() => { setView(option.id); setLimit(viewPageSizes[option.id]); }}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d={option.path} /></svg></button>)}
        </div>
      </div>

      {(activeType !== "All" || area !== "All areas" || query) && (
        <div className="research-results-meta">
          <span>{[activeType !== "All" ? activeType : null, area !== "All areas" ? area : null].filter(Boolean).join(" · ")}</span>
          <button type="button" onClick={clearFilters}>Clear filters</button>
        </div>
      )}

      {filteredItems.length ? (
        <div className={`research-results research-results--${view}`}>
          {filteredItems.slice(0, limit).map((item) => (
            <Link href={`/research/${item.slug}`} className="research-result" key={item.slug}>
              <PublicationArtwork slug={item.slug} />
              <div className="research-result__meta">
                <span>{item.area}</span>

              </div>
              <div className="research-result__content">
                <p className="research-result__type">{item.type}</p>
                <h2>{item.title}</h2>
                <p>{item.abstract}</p>
                <span className="research-result__read">Read online <span aria-hidden="true">↗</span></span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="research-empty">
          <p>No research matches those filters.</p>
          <button type="button" onClick={clearFilters}>Reset the directory</button>
        </div>
      )}
      {limit < filteredItems.length && <div className="research-load-more"><button type="button" onClick={() => setLimit(current => current + viewPageSizes[view])}>Load more</button></div>}
    </div>
  );
}
