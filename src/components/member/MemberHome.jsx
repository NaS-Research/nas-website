'use client';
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
import { LearningModuleCards } from '@/components/learn/LearningCatalog';
import { instituteSignInHref } from '@/lib/auth/institute-access.mjs';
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

export function InstituteGuestHome({learningModules, readingIndex, watchSection, anatomyPreview}) {
 const reading = featuredReading.flatMap(path =>
  Object.hasOwn(readingIndex, path) ? [{path, href:path, ...readingIndex[path]}] : []);
 return <div className="member-home member-home--personal">
  <div className="workspace-nicole-hero workspace-nicole-hero--guest">
   <header className="workspace-welcome"><h1>NaS Institute</h1></header>
   <p>Learn how living systems and medicines work, with lessons, films, and interactive models.</p>
   <Link className="workspace-text-link" href={instituteSignInHref('/account')}>Sign in or create an account</Link>
  </div>
  <div className="workspace-personal-library" id="workspace-collections">
   {reading.length > 0 && <ReadingRows id="workspace-reading-list" title="From the research library"
    browse="/research" browseLabel="Browse research" rows={reading} stillOnly/>}
   <section className="saved-learning" id="workspace-modules" aria-labelledby="workspace-modules-heading">
    <header className="saved-learning__intro">
     <div>
      <h2 id="workspace-modules-heading">Browse modules</h2>
      <p>Preview available topics. Sign in to open a module.</p>
     </div>
     <div className="saved-learning__actions">
      <Link href={instituteSignInHref('/learn/library')}>Browse the Learning Library</Link>
     </div>
    </header>
    <LearningModuleCards modules={learningModules} guestPreview/>
   </section>
   {anatomyPreview}
   {watchSection}
  </div>
  <WorkspaceDrugLibrary guestPreview/>
 </div>;
}

function ReadingRows({id, title, browse, browseLabel, rows, stillOnly = false}) {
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
       <Artwork path={row.path} type={row.type} cover={row.cover} film={stillOnly ? null : row.film} sizes="(max-width:859px) 34vw, 20vw"/>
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
   {anatomyPreview}
   {watchSection}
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
const featuredDrugs = [
 {slug:'albuterol', name:'Albuterol', cover:'/learn/albuterol-drug-library-902689b418561e9e.webp', category:'Respiratory', description:'A short-acting bronchodilator for bronchospasm.'},
 {slug:'metformin', name:'Metformin', category:'Diabetes', description:'An oral biguanide for type 2 diabetes.'},
 {slug:'atorvastatin', name:'Atorvastatin', category:'Cardiovascular', description:'A statin that lowers LDL cholesterol.'},
];

function WorkspaceDrugLibrary({guestPreview = false}) {
 return (
  <section className="workspace-drug-library" aria-labelledby="workspace-drug-library-heading">
   <header className="workspace-drug-library__header">
    <div>
     <h2 id="workspace-drug-library-heading">Drug Library</h2>
     <p>Explore how medicines work, what they treat, and key safety information.</p>
    </div>
    <Link className="workspace-text-link" href={guestPreview ? instituteSignInHref(drugLibraryPath) : drugLibraryPath}>Open the Drug Library</Link>
   </header>
   <ul className="workspace-drug-library__lineup" aria-label="Featured drug profiles">
    {featuredDrugs.map(({slug, name, category, description, cover}) => (
     <li key={slug}>
      <Link className="workspace-drug-library__drug" href={guestPreview ? instituteSignInHref(drugLibraryPath + '/' + slug) : drugLibraryPath + '/' + slug}>
       <div className={`workspace-drug-library__image workspace-drug-library__image--${slug}`} aria-hidden="true">
        {cover ? (
         <Image src={cover} alt="" fill sizes="(max-width: 410px) 76vw, (max-width: 680px) 304px, (max-width: 1440px) 33vw, 420px" />
        ) : (
         <Image src="/learn/drug-library-lineup.png" alt="" width={2172} height={724}
          sizes="(max-width: 680px) 225vw, 100vw" />
        )}
       </div>
       <div className="workspace-drug-library__caption">
        <span>{category}</span>
        <h3>{name}</h3>
        <p>{description}</p>
       </div>
      </Link>
     </li>
    ))}
   </ul>
  </section>
 );
}
