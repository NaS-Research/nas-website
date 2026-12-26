import {useState} from 'react';
import {elementGroups,isotopeSummary} from '@/lib/anatomy-studio/atomic-views.mjs';
import {atomSections} from '@/lib/anatomy-studio/periodic-table.mjs';
import PeriodicTable from './PeriodicTable';
import nav from './atomic-navigation.module.css';
import styles from './studio.module.css';

export function AtomGrid({entries,rows,selectedId,selectedRef,sectionRef,groupName,catalog,onSelect,filtered}) {
 const [mode,setMode]=useState('family');
 const groups=elementGroups(entries,{filtered:true});
 const sections=atomSections(groups,mode);
 const others=entries.filter(item=>!item.viewProfile?.atomicViews?.atom);
 const containsSelection=group=>group.models.some(item=>item.id===selectedId);
 return <>
  {sections.length>0&&<div className={nav.toolbar}>
   <label><span>Group by</span>
    <select aria-label="Group elements by" value={mode} onChange={event=>setMode(event.target.value)}>
     <option value="family">Class / Family</option>
     <option value="period">Period</option>
     <option value="group">Group</option>
     <option value="block">Block</option>
    </select>
   </label>
   <PeriodicTable groups={filtered?elementGroups(catalog,{filtered:true}):groups} selectedId={selectedId} onSelect={onSelect}/>
  </div>}
  {sections.map(section=>{
   const current=section.groups.some(containsSelection);
   return <details key={section.id} name={groupName+'-sections'} className={nav.section}
     ref={current?sectionRef:undefined} open={current||(filtered&&sections.length===1)}>
    <summary className={styles.shelfRow}>
     <span>{section.label}</span>
     <span className={styles.shelfCount}>
      <span className={nav.tally}>{section.groups.length} {section.groups.length===1?'element':'elements'} · </span>
      {section.count} {section.count===1?'model':'models'}
     </span>
     <span className={nav.toggle} aria-hidden="true"/>
    </summary>
    <div className={styles.atomGrid}>{section.groups.map(group=>{
     const {element,number,symbol,models}=group;
     const selected=containsSelection(group);
     return <details key={number} name={groupName+'-'+section.id} ref={selected?selectedRef:undefined}
       className={styles.shelfOrganism} open={selected}>
      <summary className={styles.shelfRow}>
       <span className={styles.shelfRowName}>
        <span className={styles.elementSymbol}><small><span className={styles.srOnly}>Atomic number </span>{number}</small>{symbol}</span>
        <span>{element}</span>
       </span>
       <span className={styles.shelfCount}>{models.length} {models.length===1?'isotope':'isotopes'}</span>
       <span className={nav.toggle} aria-hidden="true"/>
      </summary>
      {rows(models)}
     </details>;
    })}</div>
   </details>;
  })}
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

export {resolveAtom} from '@/lib/anatomy-studio/atomic-views.mjs';
