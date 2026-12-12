"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { orderLearningEntries } from "@/lib/learningCatalogOrder.mjs";

const pageSize = 12;
const formatOrder = ["Module", "Study guide", "Knowledge review"];
const emptyFilters = { query: "", subject: "", type: "" };
const filterKeys = { query: "q", subject: "subject", type: "type" };

export default function LearningCatalog({ entries }) {
  const [filters, setFilters] = useState(emptyFilters);
  const [limit, setLimit] = useState(pageSize);
  const subjects = useMemo(() => [...new Set(entries.map(entry => entry.subject))].sort(), [entries]);
  const formats = useMemo(() => formatOrder.filter(format => entries.some(entry => entry.type === format)), [entries]);
  const results = useMemo(() => orderLearningEntries(entries, filters), [entries, filters]);
  const { query, subject, type } = filters;

  useEffect(() => {
    function restoreFilters() {
      const params = new URLSearchParams(window.location.search);
      const subject = params.get("subject");
      const type = params.get("type");
      setFilters({
        query: params.get("q") || "",
        subject: subjects.includes(subject) ? subject : "",
        type: formats.includes(type) ? type : "",
      });
      setLimit(pageSize);
    }
    restoreFilters();
    window.addEventListener("popstate", restoreFilters);
    return () => window.removeEventListener("popstate", restoreFilters);
  }, [subjects, formats]);

  function applyFilters(nextFilters) {
    setFilters(nextFilters);
    setLimit(pageSize);
    const url = new URL(window.location.href);
    for (const [name, key] of Object.entries(filterKeys)) {
      const value = nextFilters[name].trim();
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href !== window.location.href) {
      window.history.replaceState(null, "", url);
    }
  }

  return <section className="learning-library" aria-label="Learning catalog">
    <div className="learning-toolbar">
      <label className="learning-search"><span aria-hidden="true">⌕</span><span className="sr-only">Search the library</span>
        <input type="search" placeholder="Search topics and study guides" value={query} onChange={event => applyFilters({ ...filters, query: event.target.value })} />
      </label>
      <label className="learning-filter"><span className="sr-only">Subject</span><select value={subject} onChange={event => applyFilters({ ...filters, subject: event.target.value })}><option value="">All subjects</option>{subjects.map(name => <option key={name}>{name}</option>)}</select></label>
      <label className="learning-filter"><span className="sr-only">Content type</span><select value={type} onChange={event => applyFilters({ ...filters, type: event.target.value })}><option value="">All formats</option>{formats.map(format => <option key={format}>{format}</option>)}</select></label>
    </div>
    <div className="learning-library__meta">
      <span role="status">{results.length} {results.length === 1 ? "result" : "results"}{results.length > 0 && (query.trim() ? " · Most relevant" : " · Recently updated")}</span>
      {(query || subject || type) && <button type="button" onClick={() => applyFilters(emptyFilters)}>Clear filters</button>}
    </div>
    <div className="learning-results">{results.slice(0, limit).map(entry => <Link className="learning-result" key={entry.href} href={entry.href}>
      <div className="learning-result__body"><p>{entry.subject}</p><h2>{entry.title}</h2><span>{entry.description}</span></div>
      <div className="learning-result__details"><span>{entry.type}</span><span>{entry.detail}</span><strong>Explore ↗</strong></div>
    </Link>)}</div>
    {!results.length && <div className="learning-empty"><p>No results match these filters.</p></div>}
    {results.length > limit && <div className="learning-library__meta"><button className="learning-primary-link" onClick={() => setLimit(value => value + pageSize)}>Show more <span aria-hidden="true">↓</span></button></div>}
  </section>;
}
