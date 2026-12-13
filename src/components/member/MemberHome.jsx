'use client';
import Form from 'next/form';
import Image from 'next/image';
import Link from 'next/link';
import {useEffect, useRef, useState} from 'react';
import useWorkspaceRail from './useWorkspaceRail';
import {useMember} from './MemberProvider';
import {NicoleEntry} from '@/components/nicole/NicoleProvider';
import ArtworkFilm from "@/components/research/ArtworkFilm";
import {publicationArtwork} from '@/data/publicationArtwork';
import {workspaceLists} from '@/lib/member/presentation.mjs';
import {nextResearchHighlights} from '@/lib/member/research-highlights.mjs';
import WorkspaceAccount from './WorkspaceAccount';
import SavedLearning from './SavedLearning';
import './workspace-home.css';
import './workspace-editorial.css';

function Arrow(){return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>}
function Artwork({path, type, cover, film, sizes='(max-width: 650px) 90vw, 350px'}) {
 const slug=path.startsWith('/research/')?path.split('/')[2]:null;
 const art=cover ? {src:cover} : publicationArtwork[slug];
 return <div className={`workspace-art${art?'':' workspace-art--symbol'}`} data-artwork={slug}>
  {film ? <ArtworkFilm src={film} poster={cover}/> : art?<Image src={art.coverPoster||art.src} alt="" fill sizes={sizes} style={{objectFit:art.contain||art.coverContain?'contain':'cover'}}/>:
   <svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1"><circle cx="50" cy="50" r="31"/><ellipse cx="50" cy="50" rx="14" ry="31"/><path d="M19 50h62M25 32h50M25 68h50"/>{type==='module'&&<path d="m45 42 14 8-14 8z" fill="currentColor" stroke="none"/>}</svg>}
 </div>;
}
export default function MemberHome({displayName='',accountName=displayName,accountControls,learningModules,readingIndex={},researchHighlights=[],watchSection,anatomyPreview}) {
 const member = useMember();
 const lists = workspaceLists(member.items);
 return <div className="member-home member-home--personal">
  {accountControls && <WorkspaceAccount name={accountName}>{accountControls}</WorkspaceAccount>}
  <div className="workspace-nicole-hero">
   <header className="workspace-welcome"><h1>Welcome back{displayName?<>, <span>{displayName}</span></>:''}.</h1></header>
   <NicoleEntry workspace/>
  </div>
  <WorkspacePersonalLibrary member={member} lists={lists} readingIndex={readingIndex} learningModules={learningModules}
   watchSection={watchSection} anatomyPreview={anatomyPreview}/>
  <WorkspaceDrugLibrary/>
  <WorkspaceRecommendations cards={researchHighlights}/>
 </div>;
}

const featuredReading = [
 '/research/blood-brain-barrier-prediction-audit',
 '/research/pam50-technical-repeatability',
 '/research/clinvar-conflict-atlas',
];

function ReadingRows({id, title, browse, browseLabel, rows}) {
 const trackId = id + '-cards';
 const {track, position, scrollable, move, onKeyDown, revealFocusedCard} = useWorkspaceRail(true, rows.length);
 return <section id={id} className="workspace-editorial workspace-editorial--covers workspace-editorial--reading" aria-labelledby={id + '-heading'}>
   <div className="workspace-editorial__heading">
    <h2 id={id + '-heading'}>{title}</h2>
    <div className="workspace-editorial__actions">
     <Link className="workspace-editorial__more" href={browse}>{browseLabel}</Link>
     {scrollable && <div className="workspace-explore__controls workspace-editorial__arrows">
      <button type="button" aria-label="Previous reading card" aria-controls={trackId}
       aria-disabled={!position.previous} onClick={() => move(-1)}><Arrow/></button>
      <button type="button" aria-label="Next reading card" aria-controls={trackId}
       aria-disabled={!position.next} onClick={() => move(1)}><Arrow/></button>
     </div>}
    </div>
   </div>
   <ul className="workspace-editorial__items workspace-editorial__items--rail"
    id={trackId} ref={track} tabIndex={scrollable ? 0 : undefined}
    aria-labelledby={id + '-heading'} onKeyDown={onKeyDown}>
    {rows.map(row => <li key={row.href}>
      <Link className="workspace-editorial__row" href={row.href}
        onFocus={revealFocusedCard}>
       <Artwork path={row.path} type={row.type} cover={row.cover} film={row.film} sizes="(max-width:859px) 34vw, 20vw"/>
       <span className="workspace-editorial__copy">
        <span className="workspace-editorial__area">{row.area}</span>
        <span className="workspace-editorial__category">{row.category}</span>
        <strong>{row.title}</strong>
       </span>
      </Link>
    </li>)}
   </ul>
 </section>;
}

function WorkspacePersonalLibrary({member, lists, readingIndex, learningModules, watchSection, anatomyPreview}) {
 const savedReading = lists.saved.filter(row => Object.hasOwn(readingIndex, row.path));
 const readingPaths = savedReading.length ? savedReading.map(row => row.path) : featuredReading;
 const reading = readingPaths.flatMap(path =>
  Object.hasOwn(readingIndex, path) ? [{path, href:path, ...readingIndex[path]}] : []);
 const ready = member.status === 'ready';
 return <div className="workspace-personal-library" id="workspace-collections">
  {ready && reading.length > 0 && <ReadingRows id="workspace-reading-list" title={savedReading.length ? "Reading list" : "From the research library"}
    browse="/research" browseLabel="Browse research"
    rows={reading}/>}
  <SavedLearning rows={ready ? lists.saved : []} status={member.status} learningModules={learningModules}/>
  {ready && <>
   {watchSection}
   {anatomyPreview}
  </>}
 </div>;
}

function WorkspaceRecommendations({cards}) {
 const [highlights, setHighlights] = useState(() => nextResearchHighlights(cards));
 const initialized = useRef(false);
 useEffect(() => {
  if (initialized.current || !cards.length) return;
  initialized.current = true;
  const storageKey = 'nas-institute-last-research-highlight';
  let previousLastPath;
  try { previousLastPath = localStorage.getItem(storageKey); }
  catch { previousLastPath = cards[Math.floor(Math.random() * cards.length)].path; }
  const next = nextResearchHighlights(cards, previousLastPath);
  setHighlights(next);
  try { localStorage.setItem(storageKey, next.at(-1).path); } catch {}
 }, [cards]);

 if (!highlights.length) return null;
 return (
  <section className="workspace-explore" aria-labelledby="workspace-explore-heading">
   <div className="workspace-section-heading">
    <h2 id="workspace-explore-heading">Research highlights</h2>
   </div>
   <div id="workspace-recommendations" className="workspace-explore__grid">
    {highlights.map(item => (
     <Link href={item.path} className="workspace-card" key={item.path}>
      <Artwork path={item.path} sizes="(max-width: 650px) calc(100vw - 32px), 50vw"/>
      <div className="workspace-card__copy">
       <span className="workspace-label">{item.label}</span>
       <h3>{item.title}</h3>
       <p>{item.description}</p>
      </div>
     </Link>
    ))}
   </div>
   <div className="workspace-explore__controls">
    <Link className="workspace-text-link" href="/research">Explore research <Arrow/></Link>
   </div>
  </section>
 );
}

const drugLibraryPath = '/learn/pharmacy/drugs';
const exampleDrugs = [
 {name:'Atorvastatin',slug:'atorvastatin',group:'Cholesterol'},
 {name:'Lisinopril',slug:'lisinopril',group:'Blood pressure'},
 {name:'Metformin',slug:'metformin',group:'Diabetes'},
];

function WorkspaceDrugLibrary() {
 return (
  <section className="workspace-drug-library" aria-labelledby="workspace-drug-library-heading">
   <div className="workspace-drug-library__intro">
    <h2 id="workspace-drug-library-heading">Drug Library</h2>
    <p>Study hundreds of medicines. Explore how they work, what they’re used for, and what to know about their safety.</p>
    <Link className="workspace-text-link" href={drugLibraryPath}>Browse the Drug Library <Arrow/></Link>
   </div>
   <div className="workspace-drug-library__panels">
    <div className="workspace-drug-library__lookup">
     <h3>Find a medication</h3>
     <Form action={drugLibraryPath} className="workspace-drug-library__search" role="search" aria-label="Drug Library">
      <label htmlFor="workspace-drug-search" className="sr-only">Search by generic or brand name</label>
      <input id="workspace-drug-search" name="q" type="search" autoComplete="off" required maxLength={160}
        placeholder="Search by generic or brand name"/>
      <button type="submit" aria-label="Search the Drug Library"><Arrow/></button>
     </Form>
     <ul className="workspace-drug-library__examples" aria-label="Example medication profiles">
      {exampleDrugs.map(({name,slug,group}) => (
       <li key={slug}>
        <Link href={`${drugLibraryPath}/${slug}`}><span><strong>{name}</strong><small>{group}</small></span><Arrow/></Link>
       </li>
      ))}
     </ul>
    </div>
    <div className="workspace-drug-library__lesson">
     <Image src="/learn/respiratory/lungs-cover.webp" alt="" width={960} height={960} sizes="200px" />
     <div>
      <p className="workspace-drug-library__eyebrow">Connected lesson</p>
      <h3>Airway narrowing and bronchodilators</h3>
      <p>Pair the airways lesson with the albuterol profile to connect lung physiology with how a medicine works.</p>
      <Link className="workspace-text-link" href="/learn/respiratory#graduate/airways">Open the airways lesson <Arrow/></Link>
      <Link className="workspace-text-link" href={drugLibraryPath+'/albuterol'}>View the albuterol profile <Arrow/></Link>
     </div>
    </div>
   </div>
  </section>
 );
}
