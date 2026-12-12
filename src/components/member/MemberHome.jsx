'use client';
import Image from 'next/image';
import Link from 'next/link';
import {useEffect, useRef, useState} from 'react';
import {useMember} from './MemberProvider';
import {NicoleEntry} from '@/components/nicole/NicoleProvider';
import ArtworkFilm from "@/components/research/ArtworkFilm";
import {publicationArtwork} from '@/data/publicationArtwork';
import {learningVideos, videoWatchUrl} from '@/data/learningVideos';
import {canResumeLesson, resumePath, workspaceLists} from '@/lib/member/presentation.mjs';
import {resumablePharmacyPractice} from '@/lib/member/practice.mjs';
import WorkspaceDiscovery from './WorkspaceDiscovery';
import WorkspaceAccount from './WorkspaceAccount';
import './workspace-home.css';
import './workspace-discovery.css';
import './workspace-editorial.css';

const explore = [
 {path:'/research/clinvar-conflict-atlas', title:'The ClinVar Conflict Atlas', label:'Research', description:'Follow a question through the evidence.'},
 {path:'/research/introducing-anatomy-studio', title:'Introducing Anatomy Studio', label:'Tools & learning', description:'A new perspective on the structures of life.'},
 {path:'/research/building-the-next-stage-of-nas-computing', title:'Building the next stage of NaS computing', label:'Inside NaS', description:'The infrastructure behind what comes next.'},
];
function Arrow(){return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>}
function Artwork({path, type, cover, film, sizes='(max-width: 650px) 90vw, 350px'}) {
 const slug=path.startsWith('/research/')?path.split('/')[2]:null;
 const art=cover ? {src:cover} : publicationArtwork[slug];
 return <div className={`workspace-art${art?'':' workspace-art--symbol'}`} data-artwork={slug}>
  {film ? <ArtworkFilm src={film} poster={cover}/> : art?<Image src={art.coverPoster||art.src} alt="" fill sizes={sizes} style={{objectFit:art.contain||art.coverContain?'contain':'cover'}}/>:
   <svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1"><circle cx="50" cy="50" r="31"/><ellipse cx="50" cy="50" rx="14" ry="31"/><path d="M19 50h62M25 32h50M25 68h50"/>{type==='module'&&<path d="m45 42 14 8-14 8z" fill="currentColor" stroke="none"/>}</svg>}
 </div>;
}
export default function MemberHome({initialTab='In progress',displayName='',accountName=displayName,accountControls,openCollections=false,practiceQuestions,learningIndex,readingIndex={}}) {
 const member = useMember();
 const lists = workspaceLists(member.items);
 const resume = member.status === 'ready'
  ? lists.continued.find(canResumeLesson)
  : null;
 return <div className="member-home member-home--personal">
  {accountControls && <WorkspaceAccount name={accountName}>{accountControls}</WorkspaceAccount>}
  <div className="workspace-nicole-hero">
   <header className="workspace-welcome"><h1>Welcome back{displayName?<>, <span>{displayName}</span></>:''}.</h1></header>
   <NicoleEntry workspace/>
  </div>
  <WorkspacePersonalLibrary member={member} lists={lists} resume={resume} readingIndex={readingIndex}/>
  <WorkspaceDiscovery index={learningIndex} activePath={resume?.path} Link={Link}/>
  {openCollections && <WorkspaceCollections key={initialTab} member={member} lists={lists} initialTab={initialTab} practiceQuestions={practiceQuestions} />}
  <WorkspaceRecommendations/>
 </div>;
}
const myLearning = '/account?tab=in-progress#my-learning';
const savedLearning = '/account?tab=saved#my-learning';

function moduleDetail(row) {
 const sections = row.item.sections;
 if (row.progress?.completed) return 'Completed';
 if (!canResumeLesson(row)) return `Saved · ${sections.length} sections`;
 const visited = new Set([...(row.progress.visited || []), row.progress.lastSection]);
 const count = sections.filter(id => visited.has(id)).length;
 return `${count} of ${sections.length} sections visited`;
}

const featuredReading = [
 '/research/blood-brain-barrier-prediction-audit',
 '/research/pam50-technical-repeatability',
 '/research/clinvar-conflict-atlas',
];

const watchCovers = {
 TyBZvTlBrys: '/learn/interactive/agonist-antagonist-v1/poster.png',
 HNftmft7T0s: '/learn/models/realistic-heart-preview.jpeg',
 '4UXz8KnGvSo': '/learn/interactive/heart-electrical-v2/poster.png',
};
const watch = learningVideos.filter(video => Object.hasOwn(watchCovers, video.id)).map(video => ({
 href:videoWatchUrl(video.id), path:'/learn/watch', cover:watchCovers[video.id], external:true,
 title:video.title, detail:[video.subject, video.duration].filter(Boolean).join(' · '),
}));

const editorialCoverSizes = {
 reading: '(max-width:859px) 34vw, 20vw',
 watch: '(max-width:639px) 100vw, (max-width:1023px) 50vw, 33vw',
};

function EditorialRows({id, layout, title, browse, browseLabel='View all', rows}) {
 const reading = layout === 'reading';
 const [animateCovers, setAnimateCovers] = useState(true);
 const hasAnimatedCovers = reading && rows.some(row => row.film);
 const trackId = id + '-cards';
 const {track, position, scrollable, move, onKeyDown, revealFocusedCard} = useWorkspaceRail(reading, rows.length);
 return <section className={`workspace-editorial workspace-editorial--covers workspace-editorial--${layout}`} aria-labelledby={id}>
   <div className="workspace-editorial__heading">
    <h2 id={id}>{title}</h2>
    <div className="workspace-editorial__actions">
     <Link className="workspace-editorial__more" href={browse}>{browseLabel}</Link>
     {hasAnimatedCovers && <button type="button" className="workspace-editorial__motion workspace-editorial__more"
      onClick={() => setAnimateCovers(animate => !animate)}>{animateCovers ? "Pause covers" : "Play covers"}</button>}
     {reading && scrollable && <div className="workspace-explore__controls workspace-editorial__arrows">
      <button type="button" aria-label="Previous reading card" aria-controls={trackId}
       aria-disabled={!position.previous} onClick={() => move(-1)}><Arrow/></button>
      <button type="button" aria-label="Next reading card" aria-controls={trackId}
       aria-disabled={!position.next} onClick={() => move(1)}><Arrow/></button>
     </div>}
    </div>
   </div>
   <ul className={`workspace-editorial__items${reading ? ' workspace-editorial__items--rail' : ''}`}
    id={trackId} ref={reading ? track : undefined} tabIndex={reading && scrollable ? 0 : undefined}
    aria-labelledby={id} onKeyDown={reading ? onKeyDown : undefined}>
    {rows.map(row => <li key={row.href}>
      <Link className="workspace-editorial__row" href={row.href}
        onFocus={reading ? revealFocusedCard : undefined}
        target={row.external ? "_blank" : undefined} rel={row.external ? "noopener noreferrer" : undefined}>
       <Artwork path={row.path} type={row.type} cover={row.cover} film={animateCovers ? row.film : undefined} sizes={editorialCoverSizes[layout]}/>
       <span className="workspace-editorial__copy">
        {reading ? <>
         <span className="workspace-editorial__area">{row.area}</span>
         <span className="workspace-editorial__category">{row.category}</span>
         <strong>{row.title}</strong>
        </> : <>
         <strong>{row.title}</strong>
         <span>{row.detail}{row.external && <span className="sr-only"> · Opens on YouTube in a new tab</span>}</span>
        </>}
       </span>
      </Link>
    </li>)}
   </ul>
 </section>;
}

function WorkspacePersonalLibrary({member, lists, resume, readingIndex}) {
 const savedReading = lists.saved.filter(row => Object.hasOwn(readingIndex, row.path));
 const readingPaths = savedReading.length ? savedReading.map(row => row.path) : featuredReading;
 const reading = readingPaths.flatMap(path =>
  Object.hasOwn(readingIndex, path) ? [{path, href:path, ...readingIndex[path]}] : []);
 const ready = member.status === 'ready';
 return <div className="workspace-personal-library" id="workspace-collections">
  <section className="workspace-editorial workspace-editorial--continue" aria-labelledby="workspace-continue">
   <div className="workspace-editorial__heading">
    <h2 id="workspace-continue">Continue</h2>
    <Link href={myLearning} className="workspace-editorial__more">My Learning<Arrow/></Link>
   </div>
   {resume ? <Link className="workspace-editorial__resume" href={resumePath(resume)}>
     <span><strong>{resume.item.title}</strong><span>{moduleDetail(resume)} · {resume.progress.lastSection.replaceAll('-', ' ')}</span></span>
     <span className="workspace-editorial__action">Resume lesson<Arrow/></span>
    </Link> : <p className="workspace-editorial__empty" role="status">
      {member.status === 'loading' ? 'Loading your modules…' : ready ? 'Modules you start will appear here.' : 'Your learning activity is unavailable.'}
    </p>}
  </section>
  {ready && <>
   {reading.length > 0 && <EditorialRows id="workspace-reading-list" layout="reading" title={savedReading.length ? "Reading list" : "From the research library"}
    browse={savedReading.length ? savedLearning : '/research'} browseLabel={savedReading.length ? 'All saved' : 'Browse research'}
    rows={reading}/>}
   <EditorialRows id="workspace-watch" layout="watch" title="NaS Watch" browse="/learn/watch" browseLabel="Browse films" rows={watch}/>
   <AnatomyStudioFeature/>
  </>}
 </div>;
}

function AnatomyStudioFeature() {
 const art = publicationArtwork['introducing-anatomy-studio'];
 return <section className="workspace-editorial workspace-studio-feature" aria-labelledby="workspace-anatomy-studio">
   <div className="workspace-studio-feature__art">
    <Image src={art.src} alt={art.alt} fill sizes="(max-width:767px) 100vw, 59vw"/>
   </div>
   <div className="workspace-studio-feature__copy">
    <h2 id="workspace-anatomy-studio">Anatomy Studio</h2>
    <p>Explore interactive 3D anatomy. Rotate organs and cells to see their structures and select landmarks to learn more.</p>
    <Link className="workspace-editorial__more" href="/learn/anatomy">Open Anatomy Studio</Link>
   </div>
 </section>;
}

const collectionTypes = {
 module: {label:'Lesson', plural:'Lessons'},
 paper: {label:'Paper', plural:'Papers'},
 article: {label:'Article', plural:'Articles'},
 tool: {label:'Tool', plural:'Tools'},
 practice: {label:'Practice', plural:'Practice'},
};

function WorkspaceCollections({member, lists, initialTab, practiceQuestions}) {
 const [tab, setTab] = useState(initialTab);
 const [filter, setFilter] = useState('all');
 const {saved, notes, history} = lists;
 const inProgress = history.flatMap(row => {
  if (canResumeLesson(row)) {
   const total = row.item.sections.length;
   const visited = (row.progress.visited || []).filter(id => row.item.sections.includes(id)).length;
   return [{row, href:resumePath(row), action:'Resume lesson', detail:`${visited} of ${total} sections visited`}];
  }
  const practice = resumablePharmacyPractice(row, practiceQuestions);
  return practice ? [{row, href:practice.href, action:'Resume practice', detail:`${practice.answered} of ${practice.total} answered`}] : [];
 });
 const availableTypes = [...new Set(saved.map(row => row.item.type))];
 const showFilter = tab === 'Saved' && saved.length >= 7 && availableTypes.length > 1;
 const activeType = showFilter && availableTypes.includes(filter) ? filter : 'all';
 const savedRows = saved.filter(row => activeType === 'all' || row.item.type === activeType)
  .map(row => ({row, href:resumePath(row), action:'Open'}));
 const rows = tab === 'In progress' ? inProgress : savedRows;
 const ready = member.status === 'ready';
 const tabs = [['In progress', inProgress.length], ['Saved', saved.length], ['Notes', notes.length], ['History', history.length]];

 return (
  <section id="my-learning" className="workspace-learning-details" aria-labelledby="my-learning-heading" tabIndex={-1}>
   <h2 id="my-learning-heading">My Learning</h2>
   {member.status === 'loading' ? <div className="workspace-loading" role="status">Loading My Learning…</div> : !ready ?
    <div className="member-empty" role="status"><h2>My Learning couldn’t be loaded.</h2><p>{member.message || 'Sign in to access your saved work.'}</p><button onClick={member.retry}>Try again</button></div> :
    <div className="workspace-library">
     <div className="workspace-library__toolbar">
      <nav className="member-tabs" aria-label="My Learning views">
       {tabs.map(([name, count]) => <button key={name} type="button" aria-pressed={tab === name}
          onClick={() => { setTab(name); setFilter('all'); }}>
         {name}{count > 0 && <span className="workspace-count">{count}</span>}
        </button>)}
      </nav>
      {showFilter && <label className="workspace-collection-filter">Item type
        <select value={activeType} onChange={event => setFilter(event.target.value)}>
         <option value="all">All types</option>
         {availableTypes.map(type => <option value={type} key={type}>{collectionTypes[type].plural}</option>)}
        </select>
       </label>}
     </div>
     {tab === 'Notes' ? <div className="workspace-notes">{notes.length?notes.map(row=><article key={row.path+row.section}><span className="workspace-label">{row.section?row.section.replaceAll('-',' '):row.item.type}</span><h3><Link href={`${row.path}${row.section?'#'+encodeURIComponent(row.section):''}`}>{row.item.title}</Link></h3><p className="member-note">{row.text}</p><Link className="workspace-text-link" href={row.path.startsWith('/research/')?row.path+'?edit-note=1':row.path}>Open note <Arrow/></Link></article>):<Empty tab={tab}/>}</div> :
      tab === 'History' ? <WorkspaceHistory rows={history}/> :
      rows.length ? <WorkspaceCollectionRows rows={rows} member={member} removable={tab === 'Saved'}/> :
      tab === 'In progress' ? <p className="workspace-collection-empty" role="status">No lessons or practice to continue.</p> : <Empty tab="Saved"/>}
     <p className="member-save-status" role="status">{member.message}</p>
    </div>}
  </section>
 );
}

function WorkspaceCollectionRows({rows, member, removable}) {
 return (
  <ul className="workspace-collection-rows">
   {rows.map(({row, href, action, detail}) => (
    <li key={row.path}>
     <Link href={href} className="workspace-collection-row__link">
      <span className="workspace-collection-row__title">
       <span>{collectionTypes[row.item.type].label}</span>
       <strong>{row.item.title}</strong>
       {detail && <span>{detail}</span>}
      </span>
      <span className="workspace-collection-row__action">{action}<Arrow/></span>
     </Link>
     {removable && <button type="button" className="workspace-remove" disabled={member.saving}
       onClick={() => member.save(row.path,'save',{saved:false})}
       aria-label={`Remove ${row.item.title} from saved`}>Remove</button>}
    </li>
   ))}
  </ul>
 );
}

function WorkspaceHistory({rows}) {
 if (!rows.length) return <Empty tab="History"/>;
 return (
  <div className="workspace-cards">
   {rows.map(row => <article className="workspace-card" key={row.path}>
     <Link href={resumePath(row)}>
      <Artwork path={row.path} type={row.item.type}/>
      <div className="workspace-card__copy">
       <span className="workspace-label">
        {row.item.type} · {row.progress?.completed ? 'Completed' : row.progress?.lastSection ? 'In progress' : 'Practice saved'}
       </span>
       <h3>{row.item.title}</h3>
       {row.item.sections.length > 0 && <p>
         {(row.progress?.visited || []).filter(id => row.item.sections.includes(id)).length} of {row.item.sections.length} sections visited
        </p>}
       <span className="workspace-card__open">Open <Arrow/></span>
      </div>
     </Link>
    </article>)}
  </div>
 );
}
function useWorkspaceRail(enabled, itemCount) {
 const track = useRef(null);
 const [position, setPosition] = useState({previous: false, next: false});

 useEffect(() => {
  const element = track.current;
  if (!enabled || !element) return;
  function update() {
   const previous = element.scrollLeft > 1;
   const next = element.scrollLeft + element.clientWidth < element.scrollWidth - 1;
   setPosition(current => current.previous === previous && current.next === next ? current : {previous, next});
  }
  update();
  element.addEventListener('scroll', update, {passive: true});
  const observer = new ResizeObserver(update);
  observer.observe(element);
  for (const child of element.children) observer.observe(child);
  return () => {
   element.removeEventListener('scroll', update);
   observer.disconnect();
  };
 }, [enabled, itemCount]);

 function move(direction) {
  const element = track.current;
  if (!element?.firstElementChild) return;
  if (direction < 0 && element.scrollLeft <= 1) return;
  const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
  const width = element.firstElementChild.getBoundingClientRect().width;
  element.scrollBy({left: direction * (width + gap)});
 }

 function revealFocusedCard(event) {
  const element = track.current;
  if (!element) return;
  const viewport = element.getBoundingClientRect();
  const card = event.currentTarget.getBoundingClientRect();
  const offset = Math.min(0, card.left - viewport.left) || Math.max(0, card.right - viewport.right);
  if (Math.abs(offset) > 1) element.scrollBy({left: offset, behavior: 'instant'});
 }

 function onKeyDown(event) {
  if (event.target !== event.currentTarget || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  move(event.key === 'ArrowLeft' ? -1 : 1);
 }

 return {track, position, scrollable: position.previous || position.next, move, onKeyDown, revealFocusedCard};
}
function WorkspaceRecommendations() {
 const {track, position, scrollable, move, onKeyDown, revealFocusedCard} = useWorkspaceRail(true, explore.length);

 return (
  <section className="workspace-explore" aria-labelledby="workspace-explore-heading">
   <div className="workspace-section-heading">
    <h2 id="workspace-explore-heading">Research highlights</h2>
   </div>
   <div id="workspace-recommendations" ref={track} className="workspace-explore__track" role="group"
    tabIndex={scrollable ? 0 : undefined} aria-label="Research articles" onKeyDown={onKeyDown}>
    {explore.map(item => (
     <Link href={item.path} className="workspace-card" key={item.path} onFocus={revealFocusedCard}>
      <Artwork path={item.path} sizes="(max-width: 650px) calc(100vw - 32px), (max-width: 1119px) 50vw, 420px"/>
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
    <div className="workspace-explore__arrows" hidden={!scrollable}>
     <button type="button" aria-label="Previous recommendation" aria-controls="workspace-recommendations"
      aria-disabled={!position.previous} onClick={() => move(-1)}><Arrow/></button>
     <button type="button" aria-label="Next recommendation" aria-controls="workspace-recommendations"
      aria-disabled={!position.next} onClick={() => move(1)}><Arrow/></button>
    </div>
   </div>
  </section>
 );
}
function Empty({tab,filtered=false}) {
 return <div className="workspace-empty"><div><span className="workspace-empty__mark" aria-hidden="true">{tab==='Notes'?'✎':'↗'}</span><h3>{tab==='Saved'?filtered?'Nothing saved in this category yet.':'Keep what catches your attention.':tab==='Notes'?'A place for your own thinking.':'Your next visit starts here.'}</h3><p>{tab==='Saved'?'Bookmark an article, lesson, or tool. Find it here whenever you need it.':tab==='Notes'?'Notes you save alongside your reading and learning will appear here.':'Lessons you start and complete will appear here.'}</p><div className="workspace-empty__links"><Link href="/research">Explore research <Arrow/></Link><Link href="/learn">Find something to learn <Arrow/></Link></div></div></div>;
}
