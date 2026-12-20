'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createTerminologyIndex } from '@/lib/medicalTerminologyIndex.mjs';
import Practice from './Practice';
import styles from './terminology.module.css';

const savedKey = 'nas-medical-terminology-saved-v1';

export default function TerminologyExplorer({terms,practice,learningPairs,wordPartsSource,initialSelection,initialQuery = ''}) {
  const {findMedicalTerms,relatedTerms,systems,validSavedTerms,wordPartIndex}=useMemo(()=>
    createTerminologyIndex(terms,learningPairs),[terms,learningPairs]);
  const search = useRef(null);
  const filter = useRef(null);
  const filterTray = useRef(null);
  const [searchFocused,setSearchFocused]=useState(false);
  const [active,setActive]=useState(-1);
  const [filtersOpen,setFiltersOpen]=useState(false);
  const [termOpen,setTermOpen]=useState(Boolean(initialSelection));
  const [mode,setMode] = useState('explore');
  const [part,setPart] = useState('');
  const [saved,setSaved] = useState([]);
  const [savedOnly,setSavedOnly] = useState(false);
  const [storage,setStorage] = useState('loading');

  useEffect(() => {
    try {
      const value=window.localStorage.getItem(savedKey);
      setSaved(value ? validSavedTerms(JSON.parse(value)) : []);
      setStorage('ready');
    } catch { setStorage('unavailable'); }
  },[validSavedTerms]);
  useEffect(() => {
    if (storage!=='ready') return;
    try { window.localStorage.setItem(savedKey,JSON.stringify(saved)); }
    catch { setStorage('unavailable'); }
  },[saved,storage]);

  useEffect(() => {
    if (!filtersOpen) return;
    function dismiss(event) {
      if (!filter.current?.contains(event.target) && !filterTray.current?.contains(event.target)) setFiltersOpen(false);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [filtersOpen]);

  function openTerm(id) {
    clearLookup(); selectTerm(id); setMode('explore');
  }
  const [query, setQuery] = useState(initialQuery);
  const [system, setSystem] = useState('');
  const [selected, setSelected] = useState(initialSelection);
  const results = findMedicalTerms(query, system, part).filter(item=>!savedOnly || saved.includes(item.id));
  const term = results.find((item) => item.id === selected) ?? results[0];
  const suggestions = results.slice(0, 6);
  const hasQuery = query.trim().length > 0;
  const expanded = searchFocused && hasQuery;
  const filterCount = Number(Boolean(system))+Number(Boolean(part))+Number(savedOnly);

  function clearLookup() {
    setQuery(''); setSystem(''); setPart(''); setSavedOnly(false); setActive(-1); setTermOpen(false);
  }
  function selectTerm(id) {
    setSelected(id); setSearchFocused(false); setActive(-1); setTermOpen(true);
    requestAnimationFrame(()=>document.getElementById('term-name')?.focus());
  }
  function backToTerms() {
    setTermOpen(false);
    requestAnimationFrame(()=>document.getElementById('term-index-'+term.id)?.focus());
  }
  function lookupKey(event) {
    if (event.key==='Escape') {
      if (expanded) { event.preventDefault(); setSearchFocused(false); setActive(-1); }
      return;
    }
    if (!hasQuery || !suggestions.length) return;
    if (event.key==='ArrowDown'||event.key==='ArrowUp') {
      event.preventDefault(); setSearchFocused(true);
      const count=suggestions.length;
      setActive(value=>event.key==='ArrowDown' ? (value+1)%count : value<0 ? count-1 : (value-1+count)%count);
    } else if (event.key==='Enter') {
      event.preventDefault();
      selectTerm(suggestions[Math.max(0,active)].id);
    }
  }

  return <section className={styles.explorer} aria-label="Medical terminology learning tool">
    <div className={styles.modes} role="group" aria-label="Learning mode">
      <button className={styles.control} type="button" aria-pressed={mode==='explore'} onClick={()=>setMode('explore')}>Dictionary</button>
      <button className={styles.control} type="button" aria-pressed={mode==='practice'} onClick={()=>setMode('practice')}>Practice</button>
    </div>
    <div hidden={mode!=='explore'} className={styles.lookup}>
      <div className={styles.lookupRow}>
        <div className={styles.filterGroup} onKeyDown={event=>{
          if (filtersOpen && event.key==='Escape' && !event.isComposing) {
            event.preventDefault(); setFiltersOpen(false); filter.current.focus();
          }
        }}>
          <button ref={filter} type="button" className={styles.filterTrigger} aria-expanded={filtersOpen}
            aria-controls="terminology-filters" onClick={()=>{setFiltersOpen(!filtersOpen);setSearchFocused(false);}}>
            <span>Filter</span><span aria-hidden="true">☷</span>{filterCount>0 && <b aria-label={filterCount+' active filters'}>{filterCount}</b>}
          </button>
          <div ref={filterTray} id="terminology-filters" className={styles.filterTray} hidden={!filtersOpen}>
            <label>Body system<select value={system} onChange={event=>{setSystem(event.target.value);setActive(-1);setTermOpen(false);}}>
              <option value="">All systems</option>{systems.map(item=><option key={item}>{item}</option>)}
            </select></label>
            <label>Word part<select value={part} onChange={event=>{setPart(event.target.value);setActive(-1);setTermOpen(false);}}>
              <option value="">All word parts</option>{wordPartIndex.map(item=><option key={item.part} value={item.part}>{item.part} · {item.meaning}</option>)}
            </select></label>
            <button className={styles.control} type="button" aria-pressed={savedOnly} onClick={()=>{setSavedOnly(!savedOnly);setTermOpen(false);}}>Saved terms ({saved.length})</button>
            {filterCount>0 && <button className={styles.textButton} type="button" onClick={()=>{setSystem('');setPart('');setSavedOnly(false);setTermOpen(false);}}>Clear filters</button>}
          </div>
        </div>
        <div className={styles.searchWrap} role="search" aria-label="Medical terms">
          <div className={styles.searchField} onBlur={event=>{if(!event.currentTarget.parentElement.contains(event.relatedTarget)){setSearchFocused(false);setActive(-1);}}}>
            <LookupIcon name="search" />
            <label className={styles.sr} htmlFor="medical-term-search">Search terms, definitions, or word parts</label>
            <input id="medical-term-search" ref={search} type="search" role="combobox"
              autoComplete="off" spellCheck={false} aria-haspopup="listbox" aria-autocomplete="list"
              aria-controls="medical-term-matches" aria-expanded={expanded}
              aria-activedescendant={expanded && suggestions[active] ? 'term-match-'+suggestions[active].id : undefined}
              placeholder="Search terms" value={query}
              onFocus={()=>{setSearchFocused(true);setFiltersOpen(false);}} onKeyDown={lookupKey}
              onChange={event=>{setQuery(event.target.value);setSearchFocused(true);setActive(-1);setTermOpen(false);}} />
            {query && <button className={styles.clearSearch} type="button" aria-label="Clear search"
              onClick={()=>{setQuery('');setActive(-1);setTermOpen(false);search.current.focus();}}><LookupIcon name="close" /></button>}
          </div>
          <ul id="medical-term-matches" className={styles.suggestions} role="listbox" aria-label="Matching medical terms" hidden={!expanded}>
            {suggestions.length ? suggestions.map((item,index)=><li key={item.id} id={'term-match-'+item.id}
              role="option" aria-selected={active===index} onPointerDown={event=>event.preventDefault()} onClick={()=>selectTerm(item.id)}>
              <span><strong>{item.term}</strong><small>{item.definition}</small></span><span aria-hidden="true">↗</span>
            </li>) : <li role="presentation" className={styles.noSuggestion}>No matches. Try a shorter word part.</li>}
          </ul>
        </div>
      </div>
      <span className={styles.sr}>{storage==='loading'?'Loading saved terms…':storage==='unavailable'?'Browser storage is unavailable. Saves last for this visit.':'Saved on this browser only.'}</span>
    </div>
    <div hidden={mode!=='practice'}><Practice terms={terms} practice={practice} onReview={openTerm}/></div>
    <div hidden={mode!=='explore'} className={styles.workspace} data-term-open={termOpen && Boolean(term)}>
      <aside className={styles.index} aria-label="Term index">
        <p className={styles.resultCount} role="status">{results.length} {results.length === 1 ? 'term' : 'terms'}</p>
        {!!results.length && <ul className={styles.termList} aria-label="Matching terms">
          {results.map(item=><li key={item.id}><button id={'term-index-'+item.id} type="button" aria-pressed={item.id===term?.id} aria-controls="term-detail"
            onClick={()=>selectTerm(item.id)}><strong>{item.term}</strong></button></li>)}
        </ul>}
      </aside>
      {term ? <TermDetail key={term.id} term={term} onBack={backToTerms} related={relatedTerms(term.id)} wordPartsSource={wordPartsSource} onReview={openTerm} saved={saved.includes(term.id)}
        toggleSaved={()=>setSaved(previous=>previous.includes(term.id) ? previous.filter(id=>id!==term.id) : [...previous,term.id])} />
        : <div className={styles.empty}>
          <h2>{savedOnly && !saved.length ? 'No saved terms yet' : 'No matching terms'}</h2>
          <p>{savedOnly && !saved.length ? 'Save a term from its definition to find it here.' : 'Try a shorter word part, a definition like “fast heart rate,” or clear your filters.'}</p>
          <button className={styles.control} type="button" onClick={()=>{clearLookup();search.current.focus();}}>Clear search and filters</button>
        </div>}
    </div>
  </section>;
}

function LookupIcon({name}) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    {name==='search' ? <><circle cx="10.75" cy="10.75" r="6.25"/><path d="m15.4 15.4 4.35 4.35"/></>

      :<path d="m7 7 10 10M17 7 7 17"/>}
  </svg>;
}

function Pronunciation({term}) {
  const audio=useRef(null), attempt=useRef(0), pending=useRef(false);
  const [phase,setPhase]=useState('idle');
  const name={idle:'Play',loading:'Loading',playing:'Pause',paused:'Resume',ended:'Replay',error:'Retry'}[phase];

  async function play() {
    const player=audio.current;
    if (pending.current) return;
    if (!player.paused && !player.ended) {player.pause();return;}
    const request=++attempt.current;
    pending.current=true;
    setPhase('loading');
    if (phase==='error' || !player.getAttribute('src')) {
      player.src='/institute/medical-terminology/audio/'+encodeURIComponent(term.id);
    }
    if (player.ended) player.currentTime=0;
    try {await player.play();} catch {
      if (request===attempt.current) setPhase('error');
    } finally {if(request===attempt.current) pending.current=false;}
  }

  return <div className={styles.pronunciation}>
    {term.spoken && <>
      <button className={styles.play} type="button" onClick={play} aria-label={name+' pronunciation for '+term.term}
        aria-disabled={phase==='loading'} data-phase={phase}>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none">
          {phase==='loading' ? <path d="M19 12a7 7 0 1 1-7-7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/> :
            phase==='playing' ? <path d="M9 7v10m6-10v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/> :
              phase==='ended'||phase==='error' ? <path d="M5 10a7 7 0 1 1 1.5 6M5 5v5h5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/> :
                <path d="M9 6.75a.6.6 0 0 1 .92-.51l8 5.25a.6.6 0 0 1 0 1.02l-8 5.25a.6.6 0 0 1-.92-.51z" fill="currentColor"/>}
        </svg>
      </button>
      <audio ref={audio} hidden preload="none"
        onPlaying={()=>{pending.current=false;setPhase('playing');}}
        onPause={event=>{if (!event.currentTarget.ended) setPhase(previous=>previous==='error'?'error':'paused');}}
        onEnded={()=>setPhase('ended')}
        onError={()=>{pending.current=false;setPhase('error');}} />
    </>}
    <span className={styles.phonetic} title="Capital letters mark stressed syllables">{term.pronunciation}</span>
    {phase==='error' && <span className={styles.helper} role="status">Couldn’t play. Try again.</span>}
    {!term.spoken && <span className={styles.sr}>Audio pronunciation is unavailable.</span>}
  </div>;
}

function TermDetail({term,related,wordPartsSource,onReview,onBack,saved,toggleSaved}) {
  const [answer,setAnswer]=useState(null);
  const [question,options,correctIndex]=term.quiz;
  return <article className={styles.detail} id="term-detail" aria-labelledby="term-name">
    <button className={styles.backToTerms} type="button" onClick={onBack}>Back to terms</button>
    <header className={styles.termHeader}>
      <div className={styles.termKicker}>
        <p className={styles.eyebrow}>{term.system}</p>
        <button className={styles.save} type="button" aria-label="Save term" aria-pressed={saved} onClick={toggleSaved}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill={saved?'currentColor':'none'}>
            <path d="M5.25 3.25h9.5v13.25l-4.75-3-4.75 3z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round"/>
          </svg><span>{saved?'Saved':'Save'}</span>
        </button>
      </div>
      <h2 id="term-name" tabIndex={-1}>{term.term}</h2>
      <Pronunciation term={term} />
      <p className={styles.meaning}>{term.definition}</p>
    </header>
    <section className={styles.breakdown} aria-labelledby="break-it-down">
      <h3 id="break-it-down">Word parts</h3>
      <dl className={styles.parts}>
        {term.parts.map(([part,role,meaning],index)=><div key={index}><dt><small>{role}</small><strong>{part}</strong></dt><dd>{meaning}</dd></div>)}
      </dl>
      {term.tip && <p className={styles.tip}>{term.tip}</p>}
    </section>
    {term.origin && <details className={styles.disclosure}>
      <summary>Word origin</summary>
      <div className={styles.originBody}>
        <p className={styles.originLanguage}>{term.origin.language}</p>
        <dl className={styles.roots}>
          {term.origin.roots.map(({script,latin,meaning,lang})=><div key={script}>
            <dt><strong lang={lang}>{script}</strong>{latin!==script && <span>{latin}</span>}</dt><dd>{meaning}</dd>
          </div>)}
        </dl>
        <p className={styles.literal}>“{term.origin.literal}”</p>
        <p className={styles.shift}>{term.origin.shift}</p>
      </div>
    </details>}
    {!!related.length && <section className={styles.breakdown} aria-labelledby="related-terms">
      <h3 id="related-terms">Related terms</h3>
      <div className={styles.related}>{related.map(item=>
        <button type="button" key={item.id} onClick={()=>onReview(item.id)}>{item.term}</button>)}</div>
    </section>}
    <details className={styles.disclosure}>
      <summary>Quick check</summary>
      <fieldset className={styles.quiz}>
        <legend>{question}</legend>
        <div className={styles.options}>{options.map((option,index)=><button type="button" className={styles.control}
          aria-pressed={answer===index} onClick={()=>setAnswer(index)} key={option}>{option}</button>)}</div>
        <p role="status" className={styles.quizResult}>{answer===null?'':answer===correctIndex?'Correct.':'Not quite. Try the other option.'}</p>
      </fieldset>
    </details>
    <details className={styles.disclosure}>
      <summary>Sources</summary>
      <ul className={styles.sources}>
        <li><a href={term.source}>Definition source</a></li><li><a href={wordPartsSource}>Word parts reference</a></li>
        {term.origin?.sources.filter(([,href])=>href.startsWith('https://')).map(([label,href])=><li key={href}><a href={href}>{label}</a></li>)}
      </ul>
    </details>
  </article>;
}
