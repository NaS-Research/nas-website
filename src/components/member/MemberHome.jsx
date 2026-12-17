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
import InstituteAccessCard from './InstituteAccessCard';
import {drugLibraryPath, guestDrugLibraryPath} from '@/lib/auth/guest-drug-library.mjs';
import SavedLearning from './SavedLearning';
import InstituteModulesPreview from './InstituteModulesPreview';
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
export default function MemberHome({displayName='',accountName=displayName,accountControls,learningModules,readingIndex={},researchHighlights=[],watchSection,anatomyPreview,showMedicalTerminology=false}) {
 const member = useMember();
 const lists = workspaceLists(member.items);
 return <div className="member-home member-home--personal">
  {accountControls && <WorkspaceAccount name={accountName}>{accountControls}</WorkspaceAccount>}
  <div className="workspace-nicole-hero">
   <header className="workspace-welcome"><h1>Welcome back{displayName?<>, <span>{displayName}</span></>:''}.</h1></header>
   <NicoleEntry workspace/>
  </div>
  <WorkspacePersonalLibrary member={member} lists={lists} readingIndex={readingIndex} learningModules={learningModules}
   watchSection={watchSection} anatomyPreview={anatomyPreview} showMedicalTerminology={showMedicalTerminology}/>
  <WorkspaceRecommendations cards={researchHighlights}/>
 </div>;
}

const featuredReading = [
 '/research/blood-brain-barrier-prediction-audit',
 '/research/pam50-technical-repeatability',
 '/research/clinvar-conflict-atlas',
];

export function InstituteGuestHome({learningModules, reading, watchSection, anatomyPreview}) {
 return <div className="member-home member-home--personal">
  <InstituteAccessCard title="NaS Institute" next="/account">
   Explore how living systems and medicines work through lessons, films, and interactive models.
  </InstituteAccessCard>
  <div className="workspace-personal-library" id="workspace-collections">
   {reading.length > 0 && <ReadingRows id="workspace-reading-list" title="From the research library"
    browse="/research" browseLabel="Browse research" rows={reading} stillOnly/>}
   <section className="saved-learning" id="workspace-modules" aria-labelledby="workspace-modules-heading">
    <InstituteModulesPreview modules={learningModules} guestPreview/>
   </section>
   {anatomyPreview}
   <WorkspaceDrugLibrary guestPreview/>
   {watchSection}
  </div>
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

function WorkspacePersonalLibrary({member, lists, readingIndex, learningModules, watchSection, anatomyPreview, showMedicalTerminology}) {
 const savedReading = lists.saved.filter(row => Object.hasOwn(readingIndex, row.path));
 const readingPaths = savedReading.length ? savedReading.map(row => row.path) : featuredReading;
 const reading = readingPaths.flatMap(path =>
  Object.hasOwn(readingIndex, path) ? [{path, href:path, ...readingIndex[path]}] : []);
 const ready = member.status === 'ready';
 return <div className="workspace-personal-library" id="workspace-collections">
  {ready && reading.length > 0 && <ReadingRows id="workspace-reading-list" title={savedReading.length ? "Reading list" : "From the research library"}
    browse="/research" browseLabel="Browse research"
    rows={reading}/>}
  <SavedLearning rows={ready ? lists.saved : []} learningModules={learningModules}/>
  {ready && anatomyPreview}
  <WorkspaceDrugLibrary/>
  {showMedicalTerminology && <WorkspaceMedicalTerminology/>}
  {ready && watchSection}
 </div>;
}

function WorkspaceMedicalTerminology() {
 return <section className="workspace-terminology" aria-labelledby="workspace-terminology-heading">
  <div className="workspace-terminology__intro">
   <h2 id="workspace-terminology-heading">Medical Terminology</h2>
   <p>Learn to read, say, and understand medical terms.</p>
  </div>
  <figure className="workspace-terminology__sample">
   <p className="workspace-terminology__kicker">A word, decoded</p>
   <div className="workspace-terminology__word">cholestasis</div>
   <dl className="workspace-terminology__roots">
    <div><dt>chole</dt><dd>bile</dd></div>
    <div><dt>stasis</dt><dd>stoppage</dd></div>
   </dl>
   <figcaption>Reduced or blocked bile flow.</figcaption>
  </figure>
  <Link className="workspace-terminology__action" href="/institute/medical-terminology" prefetch={false}>
   Open dictionary
  </Link>
 </section>;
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

const featuredDrugs = [
 {slug:'albuterol', name:'Albuterol', cover:'/learn/albuterol-drug-library-902689b418561e9e.webp', category:'Respiratory', description:'A short-acting bronchodilator for bronchospasm.'},
 {slug:'metformin', name:'Metformin', cover:'https://d2jscton1nmbq9.cloudfront.net/drug-library/cover-art/metformin/0f10be10058370d34a15ac1f44cbd8e7a378d357d38133003673b04b0ea5c970/cover.jpg', category:'Diabetes', description:'An oral biguanide for type 2 diabetes.'},
 {slug:'atorvastatin', name:'Atorvastatin', cover:'/learn/atorvastatin-10mg-85337cd334e92b99.jpg', coverAlt:'Opposite faces of one generic atorvastatin 10 mg tablet, marked A 53 and 10', category:'Cardiovascular', description:'A statin that lowers LDL cholesterol.', artworkNote:'Generic 10 mg shown'},
];

function WorkspaceDrugLibrary({guestPreview = false}) {
 const library = guestPreview ? guestDrugLibraryPath : drugLibraryPath;
 return (
  <section className="workspace-drug-library" aria-labelledby="workspace-drug-library-heading">
   <header className="workspace-drug-library__header">
    <div>
     <h2 id="workspace-drug-library-heading">Drug Library</h2>
     <p>Explore how medicines work, what they treat, and key safety information.</p>
    </div>
    <Link className="workspace-text-link" href={library}>Open the Drug Library</Link>
   </header>
   <ul className="workspace-drug-library__lineup" aria-label="Featured drug profiles">
    {featuredDrugs.map(({slug, name, category, description, cover,coverAlt,artworkNote}) => (
     <li key={slug}>
      <Link className="workspace-drug-library__drug" href={library + '/' + slug} prefetch={!guestPreview}>
       <div className={`workspace-drug-library__image workspace-drug-library__image--${slug}`} aria-hidden={coverAlt?undefined:true}>
        {cover ? (
         <Image src={cover} alt={coverAlt||""} fill unoptimized={slug === 'metformin'||slug === 'atorvastatin'} sizes="(max-width: 410px) 76vw, (max-width: 680px) 304px, (max-width: 1440px) 33vw, 420px" />
        ) : (
         <Image src="/learn/drug-library-lineup.png" alt="" width={2172} height={724}
          sizes="(max-width: 680px) 225vw, 100vw" />
        )}
       </div>
       <div className="workspace-drug-library__caption">
        <span>{category}</span>
        <h3>{name}</h3>
        <p>{description}</p>
        {artworkNote&&<small className="workspace-drug-library__artwork-note">{artworkNote}</small>}
       </div>
      </Link>
     </li>
    ))}
   </ul>
  </section>
 );
}
