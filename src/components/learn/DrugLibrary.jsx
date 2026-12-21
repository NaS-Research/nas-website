"use client";

import Link from "next/link";
import styles from "./DrugLibraryPagination.module.css";
import { drugLibraryPath, guestDrugLibraryPath } from "@/lib/auth/guest-drug-library.mjs";
import { instituteSignInHref } from "@/lib/auth/institute-access.mjs";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { coreDrugs } from "@/data/drugLibrary";
import { drugQuestions } from "@/data/drugQuestions";
import { getTherapeuticClassColor, therapeuticClasses } from "@/data/drugTherapeuticClasses";
import DrugQuestionBank from "@/components/learn/DrugQuestionBank";
import CatalogMenus from "@/components/CatalogMenus";
import CatalogLayoutSwitcher from "@/components/CatalogLayoutSwitcher";
import "@/components/research/publication-artwork.css";

// Only exact, reviewed profile slugs get a cover. Combination drugs stay separate.
const profileCovers = {
  albuterol: {
    src: "/learn/albuterol-drug-library-902689b418561e9e.webp",
    form: "Inhaler", strength: "90 mcg per actuation", alt: "Blue albuterol inhaler",
  },
  atorvastatin: {
    src: "/learn/atorvastatin-10mg-85337cd334e92b99.jpg",
    form: "Tablet", strength: "10 mg", alt: "Opposite faces of a tablet marked A 53 and 10",
  },
  metformin: {
    src: "https://d2jscton1nmbq9.cloudfront.net/drug-library/cover-art/metformin/0f10be10058370d34a15ac1f44cbd8e7a378d357d38133003673b04b0ea5c970/cover.jpg",
    form: "Tablet", strength: "500 mg", alt: "Two views of a round white tablet",
  },
};

function MedicationCard({ drug, view, guestPreview, editorial, mixedWide, mixedMedium, failed, onCoverError }) {
  const example = profileCovers[drug.slug];
  const cover = example?.src;
  const artworkRef = useRef(null);
  useEffect(() => {
    // A cached error may have fired before React attached the image handler.
    const image = artworkRef.current;
    if (image?.complete && !image.naturalWidth) onCoverError(drug.slug);
  }, [view, cover, drug.slug, onCoverError]);
  const name = displayName(drug.generic).replace(/\bAnd\b/g, "and");
  const href = (guestPreview ? guestDrugLibraryPath : drugLibraryPath) + "/" + drug.slug;
  const detail = drug.className || drug.category;
  if (view === "grid" && !editorial) {
    const artwork = cover && !failed;
    const label = drug.className || (drug.therapeuticClass.startsWith("Misc") || drug.therapeuticClass.length > 30
      ? drug.category : drug.therapeuticClass);
    return (
      <article className="drug-card">
        <Link href={href} prefetch={!guestPreview} className={styles.galleryCard}
          data-art={artwork || undefined} data-mixed-wide={mixedWide || undefined} data-mixed-medium={mixedMedium || undefined}>
          {artwork && (
            <div className={styles.galleryArt}>
              <img ref={artworkRef} src={cover} alt={example.alt || ""} loading="lazy"
                width="540" height="500" onError={() => onCoverError(drug.slug)} />
            </div>
          )}
          <div className={styles.galleryCaption}>
            <h2>{name}</h2>
            {artwork ? (
              <span className={styles.galleryDetail}>
                <span className="sr-only">Example shown: </span>
                <span>{example.form}</span>
                {example.strength && <span className={styles.strength}>{example.strength}</span>}
              </span>
            ) : (
              <span className={styles.galleryDetail}>
                <i className="drug-card__class-dot" style={{ "--drug-class-color": getTherapeuticClassColor(drug.therapeuticClass) }} aria-hidden="true" />
                {label}
              </span>
            )}
          </div>
        </Link>
      </article>
    );
  }
  return (
    <article className="drug-card">
      <Link href={href} prefetch={!guestPreview} aria-label={`Open profile for ${name}`}>
        <div className={styles.identity}>
          <h2>{name}</h2>
          {drug.brand && <p>{drug.brand.includes(",") ? "Brand examples" : "Brand example"} · {drug.brand}</p>}
        </div>
        {cover && !failed && view !== "compact" && (
          <img ref={artworkRef} src={cover} alt="" loading="lazy" width="104" height="78" className={styles.cover} onError={() => onCoverError(drug.slug)} />
        )}
        <div className={styles.classification}>
          <span className={styles.classChip}>
            <i className="drug-card__class-dot" style={{ "--drug-class-color": getTherapeuticClassColor(drug.therapeuticClass) }} aria-hidden="true"/>
            {drug.therapeuticClass}
          </span>
        </div>
        <div className={styles.context}>
          {detail && detail !== "Other" && detail !== drug.therapeuticClass && <p>{detail}</p>}
          {view === "preview" && drug.commonUses?.length > 0 && <p>{drug.commonUses.slice(0, 2).join(" · ")}</p>}
          {view === "preview" && drug.mechanism && <p>{drug.mechanism}</p>}
        </div>
      </Link>
    </article>
  );
}

function browseCovers(event) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const row = event.currentTarget;
  if (row.scrollWidth <= row.clientWidth) return;
  const links = Array.from(row.querySelectorAll("a"));
  const index = links.indexOf(event.target);
  if (index === -1) return;
  const move = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: links.length - 1 };
  if (!Object.hasOwn(move, event.key)) return;
  event.preventDefault();
  const next = links[move[event.key]];
  if (!next) return;
  next.focus({ preventScroll: true });
}

function revealFocusedCover(event) {
  const row = event.currentTarget;
  if (row.scrollWidth <= row.clientWidth || !event.target.matches("a:focus-visible")) return;
  event.target.scrollIntoView({ behavior: "instant", block: "nearest", inline: "start" });
}

const sortOptions = [
  ["title", "Generic name (A–Z)"],
  ["title-desc", "Generic name (Z–A)"],
  ["class", "Therapeutic class (A–Z)"],
];

const gallerySortOptions = [["covers", "Covers first"], ...sortOptions];

const letters = ["All", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
const studyClasses = ["All classes", ...therapeuticClasses.map((item) => item.name).filter((item) => coreDrugs.some((drug) => drug.therapeuticClass === item))];

function displayName(name) {
  return name.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function DrugLibrary({ guestPreview = false, profileAliases = {} }) {
  const toolbarRef = useRef(null);
  const resultsRef = useRef(null);
  const [mode, setMode] = useState("core");
  const [query, setQuery] = useState("");
  const [letter, setLetter] = useState("All");
  const [therapeuticClass, setTherapeuticClass] = useState("All classes");
  const [sort, setSort] = useState("covers");
  const [editorial, setEditorial] = useState(false);
  const [view, setView] = useState("grid");
  const [page, setPage] = useState(1);
  const [failedCovers, setFailedCovers] = useState({});
  const onCoverError = useCallback((slug) => {
    setFailedCovers(current => current[slug] ? current : { ...current, [slug]: true });
  }, []);
  const [rxResults, setRxResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [serviceUnavailable, setServiceUnavailable] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV === "development" && new URLSearchParams(window.location.search).get("design") === "editorial") {
      setEditorial(true);
      setSort("title");
    }
    const initialQuery = new URLSearchParams(window.location.search).get("q");
    if (initialQuery) setQuery(initialQuery.trim().slice(0, 160));
  }, []);

  useEffect(() => {
    const closeMenus = (event) => {
      if (event.type === "keydown" && event.key !== "Escape") return;
      if (event.type !== "keydown" && toolbarRef.current?.contains(event.target)) return;
      toolbarRef.current?.querySelectorAll("details[open]").forEach((menu) => {
        menu.open = false;
        if (event.type === "keydown") menu.querySelector("summary")?.focus();
      });
    };
    document.addEventListener("pointerdown", closeMenus);
    document.addEventListener("keydown", closeMenus);
    return () => {
      document.removeEventListener("pointerdown", closeMenus);
      document.removeEventListener("keydown", closeMenus);
    };
  }, []);

  const activeFilterCount = Number(letter !== "All") + Number(therapeuticClass !== "All classes");
  const clearFilters = () => {
    setQuery("");
    setLetter("All");
    setTherapeuticClass("All classes");
    setPage(1);
  };

  // Cover priority belongs only to casual browsing. An explicit sort always wins.
  const browsing = !editorial && !query.trim() && !activeFilterCount;
  const effectiveSort = sort === "covers" && !browsing ? "title" : sort;
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return coreDrugs
      .filter((drug) => {
        const matchesLetter = letter === "All" || drug.generic.startsWith(letter.toLowerCase());
        const example = profileCovers[drug.slug];
        const matchesQuery = !normalized || [drug.generic, drug.brand, drug.className, drug.therapeuticClass,
          drug.category, profileAliases[drug.slug], example?.form, example?.strength].filter(Boolean).join(" ").toLowerCase().includes(normalized);
        const matchesClass = therapeuticClass === "All classes" || drug.therapeuticClass === therapeuticClass;
        return matchesLetter && matchesQuery && matchesClass;
      })
      .sort((a, b) => {
        const byName = a.generic.localeCompare(b.generic);
        if (effectiveSort === "covers") return Number(Boolean(profileCovers[b.slug])) - Number(Boolean(profileCovers[a.slug])) || byName;
        if (effectiveSort === "class") return a.therapeuticClass.localeCompare(b.therapeuticClass) || byName;
        return effectiveSort === "title-desc" ? -byName : byName;
      });
  }, [letter, query, therapeuticClass, effectiveSort, profileAliases]);

  useEffect(() => {
    if (mode !== "all" || query.trim().length < 2) {
      setRxResults([]);
      setSearching(false);
      setServiceUnavailable(false);
      return undefined;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const response = await fetch(`/api/drugs/search?q=${encodeURIComponent(query.trim())}`, { signal: controller.signal });
        const payload = await response.json();
        setRxResults(payload.results || []);
        setServiceUnavailable(!response.ok || Boolean(payload.unavailable));
      } catch (error) {
        if (error.name !== "AbortError") setServiceUnavailable(true);
      } finally {
        setSearching(false);
      }
    }, 280);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [mode, query]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / 9));
  const currentPage = Math.min(page, pageCount);

  const visibleDrugs = filtered.slice((currentPage - 1) * 9, currentPage * 9);
  const hasCover = drug => Boolean(profileCovers[drug.slug]) && !failedCovers[drug.slug];

  // Only group the first complete row of illustrated profiles in the default
  // gallery. Search, explicit sorts and filtered lists keep their natural order.
  const showCoverRow = view === "grid" && effectiveSort === "covers" && currentPage === 1
    && visibleDrugs.length >= 3
    && visibleDrugs.slice(0, 3).every(hasCover);

  const otherDrugs = showCoverRow ? visibleDrugs.slice(3) : visibleDrugs;

  // Keep each row compact if only some of its records have art.
  function mixedRow(index, columns) {
    const first = index - index % columns;
    return otherDrugs.slice(first, first + columns).some(drug => !hasCover(drug));
  }

  function renderCard(drug, index, inCoverRow = false) {
    return (
      <MedicationCard key={drug.slug} drug={drug} view={view} guestPreview={guestPreview} editorial={editorial}
        failed={failedCovers[drug.slug]} onCoverError={onCoverError}
        mixedWide={!inCoverRow && mixedRow(index, 3)} mixedMedium={!inCoverRow && mixedRow(index, 2)} />
    );
  }

  function changePage(nextPage) {
    setPage(nextPage);
    resultsRef.current?.focus({ preventScroll: true });
    resultsRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
  }

  function changeMode(nextMode) {
    if (guestPreview && nextMode === "questions") {
      window.location.assign(instituteSignInHref(drugLibraryPath));
      return;
    }
    setMode(nextMode);
    setQuery("");
    setLetter("All");
    setTherapeuticClass("All classes");
    setPage(1);
  }

  return (
    <section className="drug-library" aria-labelledby="drug-library-title">
      <header className={styles.catalogHeading}>
        <h1 id="drug-library-title">Drug Library</h1>
        <div className={styles.meta}>
          {mode !== "questions" && (
            <p role="status" aria-live="polite">{mode === "core" ? `${filtered.length} ${filtered.length === 1 ? "medication" : "medications"}${letter !== "All" ? ` · ${letter}` : ""}${therapeuticClass !== "All classes" ? ` · ${therapeuticClass}` : ""}` : "RxNorm · National medication vocabulary"}</p>
          )}
          <div className={styles.actions} ref={toolbarRef}>
            {mode === "core" && (query || activeFilterCount > 0) && <button type="button" onClick={clearFilters}>Clear filters <span aria-hidden="true">×</span></button>}
            {mode === "all" && <button type="button" onClick={() => changeMode("core")}>Back to library</button>}
            <details className={styles.menu} name="drug-library-tools">
              <summary aria-label="More medication tools" title="More medication tools"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="19" cy="12" r="1.5" /></svg></summary>
              <div className={`${styles.popover} ${styles.tools}`}>
                <p>Explore medicines</p>
                {[{ id: "core", label: "Drug library", detail: `${coreDrugs.length} reviewed profiles`, icon: "M4 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-3H4V4Zm16 0h-4a3 3 0 0 0-3 3m0 14a4 4 0 0 1 4-3h3V4Z" }, { id: "all", label: "RxNorm search", detail: "National medication vocabulary", icon: "M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M16 16l5 5" }, { id: "questions", label: "Practice questions", detail: `${drugQuestions.length} questions`, icon: "M8 8a4 4 0 0 1 8 0c0 3-4 3-4 6m0 3v2" }].map((item) => <button type="button" aria-pressed={mode === item.id} key={item.id} onClick={(event) => { const menu = event.currentTarget.closest("details"); menu.open = false; changeMode(item.id); menu.querySelector("summary").focus(); }}>
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d={item.icon} /></svg>
                  <span><strong>{item.label}</strong><small>{item.detail}</small></span><b aria-hidden="true">{mode === item.id ? "✓" : null}</b>
                </button>)}
              </div>
            </details>
          </div>
        </div>
      </header>

      <div className={`research-toolbar research-toolbar--minimal ${styles.catalogToolbar}`}>
        {mode === "core" && (
          <CatalogMenus filterActive={activeFilterCount > 0}
            sortOptions={browsing ? gallerySortOptions : sortOptions} sort={effectiveSort} onSort={value => { setSort(value); setPage(1); }}
            filterPanel={
              <div className={`${styles.popover} ${styles.filters}`}>
                <label className={styles.classLabel} htmlFor="drug-class">Therapeutic class</label>
                <select id="drug-class" value={therapeuticClass} onChange={(event) => { setTherapeuticClass(event.target.value); setPage(1); }}>
                  {studyClasses.map((item) => <option key={item}>{item}</option>)}
                </select>
                <fieldset className={styles.alphabet}>
                  <legend>Starts with</legend>
                  <div>{letters.map((item) => <button type="button" aria-pressed={letter === item} onClick={() => { setLetter(item); setPage(1); }} key={item}>{item}</button>)}</div>
                </fieldset>
                <div className={styles.popoverFooter}>
                  <button type="button" onClick={clearFilters}>Reset</button>
                  <button type="button" onClick={(event) => { const menu = event.currentTarget.closest("details"); menu.open = false; menu.querySelector("summary").focus(); }}>Show {filtered.length} {filtered.length === 1 ? "medication" : "medications"}</button>
                </div>
              </div>
            }
          />
        )}
        {mode !== "questions" ? (
          <label className="research-search">
            <span className="sr-only">{mode === "core" ? "Search medications" : "Search RxNorm"}</span>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="7.5" /><path d="m16 16 5 5" />
            </svg>
            <input type="search" maxLength={160} value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} placeholder={mode === "core" ? "Search medications" : "Search RxNorm"} />
          </label>
        ) : <span className={styles.modeTitle}>Medication questions</span>}
        {mode === "core" && <CatalogLayoutSwitcher label="Medication layout" view={view} onChange={setView} />}
      </div>

      {mode === "core" ? (
        <>
          <div className={`drug-library__grid ${styles.results}`} data-layout={view} data-design={editorial ? "editorial" : "cards"} ref={resultsRef} tabIndex={-1} aria-label="Medication results">
            {showCoverRow && (
              <div className={styles.coverRow} role="group" aria-label="Illustrated medications" onKeyDown={browseCovers} onFocus={revealFocusedCover}>
                {visibleDrugs.slice(0, 3).map((drug, index) => renderCard(drug, index, true))}
              </div>
            )}
            {otherDrugs.map((drug, index) => renderCard(drug, index))}
          </div>
          {filtered.length === 0 && <div className="drug-library__empty"><strong>No medications match these filters.</strong><p>Try another therapeutic class, letter, or search term.</p></div>}
          {filtered.length > 0 && <nav className={styles.pagination} aria-label="Medication pages">
            <button type="button" disabled={currentPage === 1} onClick={() => changePage(currentPage - 1)}>Previous</button>
            <p role="status" aria-live="polite">Page {currentPage} of {pageCount}</p>
            <button type="button" disabled={currentPage === pageCount} onClick={() => changePage(currentPage + 1)}>Next</button>
          </nav>}
        </>
      ) : mode === "all" ? (
        <div className="drug-library__rxnorm" aria-live="polite">
          {query.trim().length < 2 && <div className="drug-library__prompt"><strong>Search beyond the core set.</strong><p>Enter a generic name, brand name, strength, or dosage form.</p></div>}
          {searching && <div className="drug-library__prompt"><strong>Searching RxNorm</strong><p>Checking the current national medication vocabulary.</p></div>}
          {!searching && serviceUnavailable && <div className="drug-library__prompt"><strong>Search is temporarily unavailable.</strong><p>The NaS medication library remains available above.</p></div>}
          {!searching && !serviceUnavailable && query.trim().length >= 2 && rxResults.map((drug) => (
            <a className="drug-library__rxnorm-result" href={`https://mor.nlm.nih.gov/RxNav/search?searchBy=RXCUI&searchTerm=${drug.rxcui}`} target="_blank" rel="noreferrer" key={drug.rxcui}>
              <span>RxCUI {drug.rxcui}</span><strong>{drug.name}</strong>
            </a>
          ))}
        </div>
      ) : (
        <DrugQuestionBank />
      )}

      <aside className={styles.sourceNote} aria-label="Library sources and use">
        <p className={styles.sourceTitle}>Sources &amp; use</p>
        <p>The initial catalog was seeded from the <a href="https://clincalc.com/DrugStats/Top300Drugs.aspx" target="_blank" rel="noreferrer">ClinCalc DrugStats Database</a> and is expanded as additional medication profiles are reviewed. Live search uses RxNorm. These sources do not endorse or recommend this product. Medication appearance and labeling vary by manufacturer and product.</p>
      </aside>
    </section>
  );
}
