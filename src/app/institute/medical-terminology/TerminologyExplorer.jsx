'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createTerminologyIndex } from '@/lib/medicalTerminologyIndex.mjs';
import Practice from './Practice';
import styles from './terminology.module.css';

const savedKey = 'nas-medical-terminology-saved-v1';

export default function TerminologyExplorer({terms,practice,learningPairs,wordPartsSource}) {
  const {findMedicalTerms,relatedTerms,systems,validSavedTerms,wordPartIndex}=useMemo(()=>
    createTerminologyIndex(terms,learningPairs),[terms,learningPairs]);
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

  function openTerm(id) {
    setQuery(''); setSystem(''); setPart(''); setSavedOnly(false); setSelected(id); setMode('explore');
    requestAnimationFrame(()=>document.getElementById('term-name')?.focus());
  }
  const [query, setQuery] = useState('');
  const [system, setSystem] = useState('');
  const [selected, setSelected] = useState(terms[0]?.id);
  const results = findMedicalTerms(query, system, part).filter(item=>!savedOnly || saved.includes(item.id));
  const term = results.find((item) => item.id === selected) ?? results[0];

  return <section className={styles.explorer} aria-label="Medical terminology learning tool">
    <div className={styles.modes} role="group" aria-label="Learning mode">
      <button className={styles.control} type="button" aria-pressed={mode==='explore'} onClick={()=>setMode('explore')}>Dictionary</button>
      <button className={styles.control} type="button" aria-pressed={mode==='practice'} onClick={()=>setMode('practice')}>Practice</button>
    </div>
    <div hidden={mode!=='practice'}><Practice terms={terms} practice={practice} onReview={openTerm}/></div>
    <div hidden={mode!=='explore'} className={styles.workspace}>
    <aside className={styles.index} aria-label="Term index">
    <div className={styles.filters} role="search" aria-label="Medical terms">
      <label><span className={styles.sr}>Search terms or word parts</span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the dictionary" />
      </label>
      <label><span className={styles.sr}>Body system</span>
        <select value={system} onChange={(event) => setSystem(event.target.value)}>
          <option value="">All systems</option>
          {systems.map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>
    </div>
    <details className={styles.wordBrowse} open={part ? true : undefined}>
      <summary>Browse word parts</summary>
      <label>
        <span>Filter terms by a prefix, root, or suffix</span>
        <select value={part} onChange={(event)=>setPart(event.target.value)}>
          <option value="">All word parts</option>
          {wordPartIndex.map(item=><option key={item.part} value={item.part}>{item.part} · {item.meaning} ({item.count})</option>)}
        </select>
      </label>
    </details>
    <div className={styles.savedRow}>
      <button className={styles.control} type="button" aria-pressed={savedOnly} onClick={()=>setSavedOnly(!savedOnly)}>Saved terms ({saved.length})</button>
      <span className={styles.sr}>{storage==='loading' ? 'Loading saved terms…' : storage==='unavailable' ? 'Browser storage is unavailable. Saves last for this visit.' : 'Saved on this browser only.'}</span>
    </div>
    <p className={styles.resultCount} role="status">{results.length} {results.length === 1 ? 'term' : 'terms'}</p>
    {term && <>
      <label className={styles.mobileChooser}>Choose a term
        <select value={term.id} aria-controls="term-detail" onChange={(event) => setSelected(event.target.value)}>
          {results.map((item) => <option key={item.id} value={item.id}>{item.term}</option>)}
        </select>
      </label>
      <ul className={styles.termList} aria-label="Matching terms">
        {results.map((item) => <li key={item.id}><button type="button" aria-pressed={item.id === term.id}
          aria-controls="term-detail" onClick={() => setSelected(item.id)}>
          <strong>{item.term}</strong>
        </button></li>)}
      </ul>
    </>}
    </aside>
    {term ? <TermDetail key={term.id} term={term} related={relatedTerms(term.id)} wordPartsSource={wordPartsSource} onReview={openTerm} saved={saved.includes(term.id)}
        toggleSaved={()=>setSaved(previous=>previous.includes(term.id) ? previous.filter(id=>id!==term.id) : [...previous,term.id])} />
     : <div className={styles.empty}>
      <h3>{savedOnly && !saved.length ? 'No saved terms yet' : 'No matching terms'}</h3>
      <p>{savedOnly && !saved.length ? 'Save a term from its definition to find it here.' : 'Try a shorter word part or choose another system.'}</p>
      <button className={styles.control} type="button" onClick={() => {setQuery('');setSystem('');setPart('');setSavedOnly(false);}}>Reset filters</button>
    </div>}
    </div>
    <p className={styles.education}>For learning medical language, not for diagnosis or treatment.</p>
  </section>;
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

function TermDetail({term,related,wordPartsSource,onReview,saved,toggleSaved}) {
  const [answer,setAnswer]=useState(null);
  const [question,options,correctIndex]=term.quiz;
  return <article className={styles.detail} id="term-detail" aria-labelledby="term-name">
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
    {term.origin && <section aria-labelledby="word-origin" className={styles.breakdown}>
      <h3 id="word-origin">Word origin</h3>
      <p className={styles.originLanguage}>{term.origin.language}</p>
      <dl className={styles.roots}>
        {term.origin.roots.map(({script,latin,meaning,lang})=><div key={script}>
          <dt><strong lang={lang}>{script}</strong>{latin!==script && <span>{latin}</span>}</dt><dd>{meaning}</dd>
        </div>)}
      </dl>
      <p className={styles.literal}>“{term.origin.literal}”</p>
      <p className={styles.shift}>{term.origin.shift}</p>
    </section>}
    {!!related.length && <section className={styles.breakdown} aria-labelledby="related-terms">
      <h3 id="related-terms">Related terms</h3>
      <div className={styles.related}>{related.map(item=>
        <button type="button" key={item.id} onClick={()=>onReview(item.id)}>{item.term} <span aria-hidden="true">↗</span></button>)}</div>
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
