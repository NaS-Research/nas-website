'use client';
import Image from 'next/image';
import Link from 'next/link';
import {useEffect, useRef, useState} from 'react';
import {useMember} from './MemberProvider';
import {NicoleEntry} from '@/components/nicole/NicoleProvider';
import {publicationArtwork} from '@/data/publicationArtwork';
import {canResumeLesson, resumePath, workspaceLists} from '@/lib/member/presentation.mjs';
import {resumablePharmacyPractice} from '@/lib/member/practice.mjs';
import WorkspaceDiscovery from './WorkspaceDiscovery';
import WorkspaceAccount from './WorkspaceAccount';
import './workspace-home.css';
import './workspace-discovery.css';

const explore = [
 {path:'/research/clinvar-conflict-atlas', title:'The ClinVar Conflict Atlas', label:'Research', description:'Follow a question through the evidence.'},
 {path:'/research/introducing-anatomy-studio', title:'Introducing Anatomy Studio', label:'Tools & learning', description:'A new perspective on the structures of life.'},
 {path:'/research/building-the-next-stage-of-nas-computing', title:'Building the next stage of NaS computing', label:'Inside NaS', description:'The infrastructure behind what comes next.'},
];
function Arrow(){return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>}
function Artwork({path, type, sizes='(max-width: 650px) 90vw, 350px'}) {
 const slug=path.startsWith('/research/')?path.split('/')[2]:null;
 const art=publicationArtwork[slug];
 return <div className={`workspace-art${art?'':' workspace-art--symbol'}`} data-artwork={slug}>
  {art?<Image src={art.coverPoster||art.src} alt="" fill sizes={sizes} style={{objectFit:art.contain||art.coverContain?'contain':'cover'}}/>:
   <svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1"><circle cx="50" cy="50" r="31"/><ellipse cx="50" cy="50" rx="14" ry="31"/><path d="M19 50h62M25 32h50M25 68h50"/>{type==='module'&&<path d="m45 42 14 8-14 8z" fill="currentColor" stroke="none"/>}</svg>}
 </div>;
}
export default function MemberHome({initialTab='In progress',displayName='',accountName=displayName,accountControls,openCollections=false,practiceQuestions,learningIndex}) {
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
  <WorkspaceDiscovery index={learningIndex} resume={resume} Link={Link}/>
  {openCollections && <WorkspaceCollections key={initialTab} member={member} lists={lists} initialTab={initialTab} practiceQuestions={practiceQuestions} />}
  <WorkspaceRecommendations/>
 </div>;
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
function WorkspaceRecommendations() {
 const track = useRef(null);
 const [position, setPosition] = useState({previous: false, next: false});

 useEffect(() => {
  const element = track.current;
  function update() {
   const previous = element.scrollLeft > 1;
   const next = element.scrollLeft + element.clientWidth < element.scrollWidth - 1;
   setPosition(current => current.previous === previous && current.next === next ? current : {previous, next});
  }
  update();
  element.addEventListener('scroll', update, {passive: true});
  const observer = new ResizeObserver(update);
  observer.observe(element);
  return () => {
   element.removeEventListener('scroll', update);
   observer.disconnect();
  };
 }, []);

 function move(direction) {
  const element = track.current;
  const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
  const width = element.firstElementChild.getBoundingClientRect().width;
  element.scrollBy({left: direction * (width + gap)});
 }

 function revealFocusedCard(event) {
  const element = track.current;
  const viewport = element.getBoundingClientRect();
  const card = event.currentTarget.getBoundingClientRect();
  const offset = Math.min(0, card.left - viewport.left) || Math.max(0, card.right - viewport.right);
  if (Math.abs(offset) > 1) element.scrollBy({left: offset, behavior: 'instant'});
 }

 const scrollable = position.previous || position.next;

 return (
  <section className="workspace-explore" aria-labelledby="workspace-explore-heading">
   <div className="workspace-section-heading">
    <h2 id="workspace-explore-heading">Research highlights</h2>
   </div>
   <div id="workspace-recommendations" ref={track} className="workspace-explore__track" role="group"
    tabIndex={scrollable ? 0 : undefined} aria-label="Research articles" onKeyDown={event => {
     if (event.target !== event.currentTarget || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
     event.preventDefault();
     move(event.key === 'ArrowLeft' ? -1 : 1);
    }}>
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
