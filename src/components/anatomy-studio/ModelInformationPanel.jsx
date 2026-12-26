
import Link from 'next/link';
import ContextualText,{contextualParts} from '../clinical-library/ContextualText';
import {modelAppearances} from '../../lib/anatomy-studio/model-appearances.mjs';
import styles from './model-information.module.css';

function ExternalLink({href,children,className,label}) {
 return <a className={className} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
  <span>{children}</span><span className={styles.arrow} aria-hidden="true">↗</span>
 </a>;
}

const channel={resource:'NaS Institute',lesson:'Learning Library',video:'YouTube',research:'Research',drug:'Drug Library'};
function FeaturedIn({items}) {
 if(!items.length)return null;
 return <details className={styles.section} data-model-appearances>
  <summary>Featured in</summary>
  <ul className={styles.appearances}>
   {items.map(({kind,title,detail,href})=>{
    const video=kind==='video';
    const content=<>
     <svg className={styles.medium} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
      {video?<><rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor" stroke="none"/></>
       :<path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14"/>}
     </svg>
     <span className={styles.destination}>
      <span>{channel[kind]} · {detail}</span>
      <strong>{title}</strong>
     </span>
     <span className={styles.arrow} aria-hidden="true">{video?'↗':'→'}</span>
    </>;
    return <li key={href}>{video
      ? <a href={href} target="_blank" rel="noopener noreferrer" aria-label={title+' on YouTube (opens in a new tab)'}>{content}</a>
      : <a href={href}>{content}</a>}
    </li>;
   })}
  </ul>
 </details>;
}

export default function ModelInformationPanel({record,modelId,title,category,headingRef,referenceHref,viewCue,viewNote,rotationNote,isotopeDetails}) {
 const items=modelAppearances(modelId);
 const separateReference=referenceHref&&!items.some(item=>item.href===referenceHref);
 return <article className={styles.card} data-model-information={modelId} aria-label={`${title}: model information`}>
  <div className={styles.intro}>
   <div>
    <p className={styles.eyebrow}>{category}</p>
    <h2 ref={headingRef} tabIndex={-1} className={styles.title}>{title}</h2>
    <p className={styles.subtitle}>{record.subtitle}</p>
    {isotopeDetails}
   </div>
   <div className={styles.cue}>
    <p className={styles.eyebrow}>What to look for</p>
    {viewCue?<p aria-live="polite">{viewCue}</p>:<p><ContextualText parts={contextualParts(record.watchFor,'studio:'+modelId+':watchFor')}/></p>}
   </div>
  </div>
  <details className={styles.section} data-model-facts open>
   <summary>At a glance</summary>
   <dl className={styles.facts} data-fact-count={record.facts.length}>
    {record.facts.map(fact=><div key={fact.label}>
     <dt>{fact.label}</dt>
     <dd><ExternalLink className={styles.factLink} href={fact.sourceHref}
      label={`${fact.label}: ${fact.value}. Source (opens in a new tab)`}>{fact.value}</ExternalLink></dd>
    </div>)}
   </dl>
  </details>
  <FeaturedIn items={items}/>
  <details className={styles.section} data-model-notes>
   <summary>Model notes and sources</summary>
   <div className={styles.notes}>
    <p><strong>Observed:</strong> {record.observed && <ContextualText parts={contextualParts(record.observed,'studio:'+modelId+':observed')}/>}</p>
    <p><strong>Illustrated:</strong> <ContextualText parts={contextualParts(record.illustrated,'studio:'+modelId+':illustrated')}/></p>
    {viewNote&&<p><strong>Viewer:</strong> {viewNote}</p>}
    {rotationNote&&<p className={styles.viewerNote}>{rotationNote}</p>}
    <nav className={styles.sources} aria-label={`Sources for ${title}`}>
     {record.sources.map(source=><ExternalLink className={styles.sourceLink} key={source.href} href={source.href}
      label={`${source.label} (opens in a new tab)`}>{source.label}</ExternalLink>)}
    </nav>
   </div>
  </details>
  {separateReference&&<div className={styles.drugRow}>
   <Link className={styles.sourceLink} href={referenceHref}>View in the Drug Library <span className={styles.arrow} aria-hidden="true">↗</span></Link>
  </div>}
 </article>;
}
