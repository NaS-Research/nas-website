'use client';
import { useEffect, useMemo, useState } from 'react';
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

  return <section aria-label="Medical terminology learning tool">
    <div className={styles.modes} role="group" aria-label="Learning mode">
      <button className={styles.control} type="button" aria-pressed={mode==='explore'} onClick={()=>setMode('explore')}>Explore terms</button>
      <button className={styles.control} type="button" aria-pressed={mode==='practice'} onClick={()=>setMode('practice')}>Practice · {practice.length} questions</button>
    </div>
    <div hidden={mode!=='practice'}><Practice terms={terms} practice={practice} onReview={openTerm}/></div>
    <div hidden={mode!=='explore'}>
    <h2 id="browse-terms" className={styles.browseHeading}>Explore terms</h2>
    <div className={styles.filters} role="search" aria-label="Medical terms">
      <label>Search terms or word parts
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name or word part" />
      </label>
      <label>Body system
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
      <span>{storage==='loading' ? 'Loading saved terms…' : storage==='unavailable' ? 'Browser storage is unavailable. Saves last for this visit.' : 'Saved on this browser only.'}</span>
    </div>
    <p className={styles.resultCount} role="status">{results.length} {results.length === 1 ? 'term' : 'terms'}</p>
    {term ? <div className={styles.workspace}>
      <label className={styles.mobileChooser}>Choose a term
        <select value={term.id} aria-controls="term-detail" onChange={(event) => setSelected(event.target.value)}>
          {results.map((item) => <option key={item.id} value={item.id}>{item.term}</option>)}
        </select>
      </label>
      <ul className={styles.termList} aria-label="Matching terms">
        {results.map((item) => <li key={item.id}><button type="button" aria-pressed={item.id === term.id}
          aria-controls="term-detail" onClick={() => setSelected(item.id)}>
          <strong>{item.term}</strong><span>{item.system}</span>
        </button></li>)}
      </ul>
      <TermDetail key={term.id} term={term} related={relatedTerms(term.id)} wordPartsSource={wordPartsSource} onReview={openTerm} saved={saved.includes(term.id)}
        toggleSaved={()=>setSaved(previous=>previous.includes(term.id) ? previous.filter(id=>id!==term.id) : [...previous,term.id])} />
    </div> : <div className={styles.empty}>
      <h3>{savedOnly && !saved.length ? 'No saved terms yet' : 'No matching terms'}</h3>
      <p>{savedOnly && !saved.length ? 'Save a term from its definition to find it here.' : 'Try a shorter word part or choose another system.'}</p>
      <button className={styles.control} type="button" onClick={() => {setQuery('');setSystem('');setPart('');setSavedOnly(false);}}>Reset filters</button>
    </div>}
    </div>
    <p className={styles.education}>For learning medical language, not for diagnosis or treatment.</p>
  </section>;
}

function TermDetail({term,related,wordPartsSource,onReview,saved,toggleSaved}) {
  const [answer, setAnswer] = useState(null);
  const [showPlayer,setShowPlayer] = useState(false);
  const [audioError,setAudioError] = useState(false);
  const [question, options, correctIndex] = term.quiz;
  return <article className={styles.detail} id="term-detail" aria-labelledby="term-name" aria-live="polite">
    <p className={styles.eyebrow}>{term.system}</p>
    <div className={styles.termHeading}>
      <h3 id="term-name" tabIndex={-1}>{term.term}</h3>
      <button type="button" className={styles.control} aria-pressed={saved} onClick={toggleSaved}>Save term</button>
    </div>
    <p className={styles.meaning}>{term.definition}</p>
    <section aria-labelledby="saying-term" className={styles.pronunciation}>
      <h4 id="saying-term">Say it</h4>
      <p className={styles.phonetic}>{term.pronunciation}</p>
      <p className={styles.helper}>Capital letters show the stressed syllables.</p>
      {term.spoken && !audioError ? (showPlayer ?
        <audio className={styles.audio} controls preload="none"
          src={'/institute/medical-terminology/audio/'+encodeURIComponent(term.id)}
          aria-label={'Pronunciation of '+term.term} onError={()=>setAudioError(true)} /> :
        <button type="button" className={styles.control} onClick={()=>setShowPlayer(true)}>Listen to pronunciation</button>) :
        <p className={styles.helper} role="status">{audioError ? 'The recording couldn’t load.' : 'Audio pronunciation isn’t available yet.'}</p>}
    </section>
    <section className={styles.breakdown} aria-labelledby="break-it-down">
      <h4 id="break-it-down">Break it down</h4>
      <dl className={styles.parts}>
        {term.parts.map(([part, role, meaning], index) => <div key={index}>
          <dt><small>{role}</small><strong>{part}</strong></dt><dd>{meaning}</dd>
        </div>)}
      </dl>
      {term.tip && <p className={styles.tip}><strong>Remember:</strong> {term.tip}</p>}
    </section>
    {term.origin && <section aria-labelledby="word-origin" className={styles.breakdown}>
      <h4 id="word-origin">Word origin</h4>
      <p className={styles.helper}>{term.origin.language}</p>
      <dl className={styles.parts}>
        {term.origin.roots.map(({script,latin,meaning,lang})=>
          <div key={script}><dt><strong lang={lang}>{script}</strong>{latin!==script && <small>{latin}</small>}</dt><dd>{meaning}</dd></div>)}
      </dl>
      <p className={styles.tip}><strong>Literal sense:</strong> {term.origin.literal}</p>
      <p>{term.origin.shift}</p>
      <p className={styles.sources}>{term.origin.sources.filter(([,href])=>href.startsWith('https://')).map(([label,href])=>
        <a key={href} href={href}>{label}</a>)}</p>
    </section>}
    <fieldset className={styles.quiz}>
      <legend>Quick check</legend>
      <p>{question}</p>
      <div className={styles.options}>
        {options.map((option, index) => <button type="button" className={styles.control}
          aria-pressed={answer === index} onClick={() => setAnswer(index)} key={option}>{option}</button>)}
      </div>
      <p role="status" className={styles.quizResult}>{answer === null ? '' :
        answer === correctIndex ? 'Correct.' : 'Not quite. Try the other option.'}</p>
    </fieldset>
    {!!related.length && <section aria-labelledby="related-terms">
      <h4 id="related-terms">Related terms</h4>
      <p className={styles.helper}>Compare a shared word part or a commonly confused term.</p>
      <div className={styles.options}>{related.map(item=>
        <button className={styles.control} type="button" key={item.id} onClick={()=>onReview(item.id)}>{item.term}</button>)}</div>
    </section>}
    <p className={styles.sources}><a href={term.source}>Definition source</a><a href={wordPartsSource}>Word parts reference</a></p>
  </article>;
}
