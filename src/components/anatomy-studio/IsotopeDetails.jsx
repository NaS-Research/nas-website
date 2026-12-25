import {elementGroups,isotopeSummary} from '@/lib/anatomy-studio/atomic-views.mjs';
import styles from './studio.module.css';

export function MoleculeShelf({entries,rows,onSelect,disclosure,showAtoms=false}) {
 const groups=elementGroups(entries,{filtered:true});
 if(!groups.length)return rows(entries);
 const rest=entries.filter(item=>!item.viewProfile?.atomicViews?.atom);
 const count=entries.length-rest.length;
 return <>
  <details className={styles.shelfOrganism+' '+styles.atomShelf} open={showAtoms||!rest.length}>
   <summary className={styles.shelfRow}>
    <span className={styles.shelfRowName}>Atoms</span>
    <span className={styles.shelfCount}>
     {groups.length} {groups.length===1?'element':'elements'} · {count} {count===1?'model':'models'}
    </span>
    {disclosure}
   </summary>
   <div className={styles.atomGrid}>{groups.map(({element,number,symbol,models,primary})=>
    <section aria-label={element} key={number}>
     <h4>{primary?<button className={styles.elementDefault} type="button" onClick={()=>onSelect(primary.id)}
       aria-label={'Open '+element+' · '+primary.label}>
        <span aria-hidden="true">{number} · {symbol}</span><span>{element}</span>
       </button>:<span className={styles.elementDefault}><span>{number} · {symbol}</span><span>{element}</span></span>}</h4>
     {rows(models)}
    </section>)}</div>
  </details>
  {rest.length>0&&rows(rest)}
 </>;
}

export function IsotopeDetails({atom,view}) {
 const {badge,detail}=isotopeSummary(atom);
 return <div className={styles.isotope}>
  {badge&&<span>{badge}</span>} <small>{atom.status}</small>
  <p>{detail}</p>
  <p aria-live="polite" aria-atomic="true">{view&&<><strong>{view.label}</strong> {view.note}</>}</p>
 </div>;
}

// Requested isotope IDs always win. The element slug resolves only to its reviewed default.
export function resolveAtom(entries,slug) {
 if(!slug)return null;
 const match=elementGroups(entries).find(g=>g.element.toLowerCase()===slug || slug.startsWith(g.element.toLowerCase()+'-'));
 if(!match)return null;
 if(slug===match.element.toLowerCase())return match.primary.id;
 return match.models.find(item=>item.id===slug)?.id??false;
}
