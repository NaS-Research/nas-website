import {elementGroups,isotopeSummary} from '@/lib/anatomy-studio/atomic-views.mjs';
import styles from './studio.module.css';

export function AtomGrid({entries,rows,selectedId,selectedRef,groupName,arrow}) {
 const groups=elementGroups(entries,{filtered:true});
 const others=entries.filter(item=>!item.viewProfile?.atomicViews?.atom);
 return <>
  <div className={styles.atomGrid}>{groups.map(({element,number,symbol,models})=>{
   const selected=models.some(item=>item.id===selectedId);
   return <details key={number} name={groupName} ref={selected?selectedRef:undefined}
     className={styles.shelfOrganism} open={selected}>
    <summary className={styles.shelfRow}>
     <span className={styles.shelfRowName}>
      <span className={styles.elementSymbol}><small><span className={styles.srOnly}>Atomic number </span>{number}</small>{symbol}</span>
      <span>{element}</span>
     </span>
     <span className={styles.shelfCount}>{models.length} {models.length===1?'isotope':'isotopes'}</span>
     {arrow}
    </summary>
    {rows(models)}
   </details>;
  })}</div>
  {others.length>0&&rows(others)}
 </>;
}

export function BohrLegend({particles}) {
 return <div className={styles.bohrLegend} role="group" aria-label="Bohr model particle key">
  <ul>{particles.map(({name,color,mass,charge})=>
   <li key={name}>
    <span><i aria-hidden="true" style={{backgroundColor:color}}/>{name} <small aria-label={'Charge '+charge}>{charge}</small></span>
    <span>{mass.toFixed(name==='Electron'?8:6)} Da</span>
   </li>
  )}</ul>
  <p>Mass per particle in daltons (Da). The nucleus is magnified. Marker sizes and distances are illustrative.</p>
 </div>;
}

const orbitalNotes={
 core:'Two electrons share the 1s orbital. Their radial probability peaks about 19 pm from the nucleus. Zoom in to explore this compact core.',
 outer:'The 2s electron’s radial probability peaks about 164 pm from the nucleus. It drops to zero near 44 pm. Looking through the cloud can obscure this gap, where the 1s electrons still contribute density.',
};

export function IsotopeDetails({atom,view,band}) {
 const {badge,detail}=isotopeSummary(atom);
 return <div className={styles.isotope}>
  {badge&&<span>{badge}</span>} <small>{atom.status}</small>
  <p>{detail}</p>
  <p aria-live="polite" aria-atomic="true">{view&&<><strong>{view.label}</strong> {(view.bandNotes??orbitalNotes)[band]??view.note}</>}</p>
  {view?.id==='bohr'&&atom.number===1&&<p>A proton has about 1,836 times the mass of an electron. The electron is point-like at measured scales. Its marker is enlarged for visibility. The proton’s charge radius (0.841 fm) is about 1/63,000 of the Bohr radius (52.9 pm). <a href="https://physics.nist.gov/cuu/Constants/Table/allascii.txt" target="_blank" rel="noreferrer">NIST particle masses and radii</a></p>}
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
