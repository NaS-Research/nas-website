
import Link from 'next/link';
import styles from './model-information.module.css';

function ExternalLink({href,children,className,label}) {
 return <a className={className} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
  <span>{children}</span><span className={styles.arrow} aria-hidden="true">↗</span>
 </a>;
}

export default function ModelInformationPanel({record,modelId,title,category,headingRef,referenceHref,viewNote,rotationNote}) {
 return <article className={styles.card} data-model-information={modelId} aria-label={`${title}: model information`}>
  <div className={styles.intro}>
   <div>
    <p className={styles.eyebrow}>{category}</p>
    <h2 ref={headingRef} tabIndex={-1} className={styles.title}>{title}</h2>
    <p className={styles.subtitle}>{record.subtitle}</p>
   </div>
   <div className={styles.cue}>
    <p className={styles.eyebrow}>What to look for</p>
    <p>{record.watchFor}</p>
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
  <details className={styles.section} data-model-notes>
   <summary>Model notes and sources</summary>
   <div className={styles.notes}>
    <p><strong>Observed:</strong> {record.observed}</p>
    <p><strong>Illustrated:</strong> {record.illustrated}</p>
    {viewNote&&<p><strong>Viewer:</strong> {viewNote}</p>}
    {rotationNote&&<p className={styles.viewerNote}>{rotationNote}</p>}
    <nav className={styles.sources} aria-label={`Sources for ${title}`}>
     {record.sources.map(source=><ExternalLink className={styles.sourceLink} key={source.href} href={source.href}
      label={`${source.label} (opens in a new tab)`}>{source.label}</ExternalLink>)}
    </nav>
   </div>
  </details>
  {referenceHref&&<div className={styles.drugRow}>
   <Link className={styles.sourceLink} href={referenceHref}>View in the Drug Library <span className={styles.arrow} aria-hidden="true">↗</span></Link>
  </div>}
 </article>;
}
