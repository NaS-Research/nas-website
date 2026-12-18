"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { normalizeSearch } from "@/lib/site-search/engine.mjs";

function Links({ links }) {
  if (!links.length) return null;
  return <ul>{links.map(({ label, href }) =>
    <li key={href}><Link prefetch={false} href={href}>{label}</Link></li>
  )}</ul>;
}

function Alphabet({ links }) {
  const letters = new Map();
  for (const item of links) {
    const letter = item.label[0];
    if (!letters.has(letter)) letters.set(letter, []);
    letters.get(letter).push(item);
  }
  return Array.from(letters, ([letter, entries]) => (
    <details key={letter}>
      <summary>{letter}<span>{entries.length}</span></summary>
      <Links links={entries} />
    </details>
  ));
}

export default function Directory({ sections }) {
  const [query, setQuery] = useState("");
  const input = useRef(null);
  const search = normalizeSearch(query);
  const words = search.split(" ");
  const filter = links => !search ? links : links.filter(({ label, keywords }) => {
    const text = normalizeSearch(label + " " + keywords);
    return words.every(word => text.includes(word));
  });
  const visible = sections.map(section => ({
    title: section.title,
    links: filter(section.links),
    groups: (section.groups ?? []).map(group => ({ ...group, links: filter(group.links) }))
      .filter(group => group.links.length),
  })).filter(section => section.links.length || section.groups.length);
  const count = visible.reduce((total, section) => total + section.links.length +
    section.groups.reduce((n, group) => n + group.links.length, 0), 0);
  function clear() {
    setQuery("");
    input.current.focus();
  }

  return <div className="nas-shell site-map" data-page-main>
    <header>
      <h1>Sitemap</h1>
      <div role="search">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>
        </svg>
        <input type="search" ref={input} aria-label="Search sitemap" placeholder="Search sitemap"
          value={query} onChange={event => setQuery(event.target.value)} maxLength={160} />
        {query && <button type="button" onClick={clear}>Clear</button>}
      </div>
    </header>
    <p role="status">{!count ? "No pages found. Try another name or clear your search."
      : search ? count + (count === 1 ? " result" : " results") : "Some Institute resources require sign-in."}</p>
    <nav aria-label="Sitemap">
      {visible.map(({ title, links, groups }) => (
        <section key={title}>
          <h2>{title}</h2>
          <div>
            <Links links={links}/>
            {groups.map(group => search
              ? <div key={group.title}><h3>{group.title}</h3><Links links={group.links}/></div>
              : <details key={group.title}>
                  <summary>{group.title}<span>{group.links.length}</span></summary>
                  {group.alphabetical ? <Alphabet links={group.links}/> : <Links links={group.links}/>}
                </details>)}
          </div>
        </section>
      ))}
    </nav>
  </div>;
}
