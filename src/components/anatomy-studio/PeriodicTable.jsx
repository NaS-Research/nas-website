import {useEffect,useId,useLayoutEffect,useRef,useState} from 'react';
import {PERIODIC_TABLE} from '@/lib/anatomy-studio/periodic-table.mjs';
import nav from './atomic-navigation.module.css';

const groupsInTable=Array.from({length:18},(_,i)=>i+1);
const periods=[1,2,3,4,5,6,7];
const position=(row,column)=>({gridRow:row+1,gridColumn:column+1});

// Keep the complete table in the reading order, with one tab stop for
// selectable elements. Arrow keys skip cells without a published model.
function ElementGrid({available,selected,select}) {
 const tiles=useRef(new Map());
 useEffect(()=>{
  tiles.current.get(selected.number)?.scrollIntoView({block:'nearest',inline:'nearest',container:'nearest'});
 },[selected.number]);
 function navigate(event,element) {
  const key=event.key;
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(key))return;
  event.preventDefault();
  const vertical=key==='ArrowUp'||key==='ArrowDown';
  const axis=vertical?'row':'column',fixed=vertical?'column':'row';
  const line=PERIODIC_TABLE.filter(item=>item[fixed]===element[fixed]&&available.has(item.number))
   .sort((a,b)=>a[axis]-b[axis]);
  const step=key==='ArrowLeft'||key==='ArrowUp'?-1:1;
  const next=key==='Home'?line[0]:key==='End'?line.at(-1):line[line.indexOf(element)+step];
  if(!next)return;
  select(next.number);
  tiles.current.get(next.number)?.focus({preventScroll:true});
 }
 return <div className={nav.scroller}>
  <div role="group" aria-label="Elements by period and group" className={nav.grid}>
   {groupsInTable.map(group=><span key={'g'+group} style={position(0,group)} title={'Group '+group}>{group}</span>)}
   {periods.map(period=><span key={'p'+period} className={nav.period} style={position(period,0)} title={'Period '+period}>{period}</span>)}
   <span className={nav.range} style={position(6,3)}>57–71</span>
   <span className={nav.range} style={position(7,3)}>89–103</span>
   <span className={nav.series} style={{gridRow:9}}>Lanthanides</span>
   <span className={nav.series} style={{gridRow:10}}>Actinides</span>
   {PERIODIC_TABLE.map(item=>{
    const {number,symbol,element,row,column}=item;
    const face=<><small>{number}</small><strong>{symbol}</strong></>;
    const label=element+', atomic number '+number;
    if(!available.has(number))return <span key={number} style={position(row,column)} className={nav.tile}
     role="img" title={element+' · Planned'} aria-label={label+', planned'}>{face}</span>;
    const current=number===selected.number;
    return <button key={number} style={position(row,column)} type="button" className={nav.tile}
     ref={node=>{if(node)tiles.current.set(number,node);else tiles.current.delete(number);}}
     aria-pressed={current} aria-label={label} title={element} tabIndex={current?0:-1}
     onKeyDown={event=>navigate(event,item)} onClick={()=>select(number)}>{face}</button>;
   })}
  </div>
 </div>;
}

export default function PeriodicTable({groups,selectedId,onSelect}) {
 const dialog=useRef(null);
 const titleId=useId();
 const [number,setNumber]=useState(null);
 const open=number!==null;
 useLayoutEffect(()=>{
  if(open)dialog.current.showModal();
 },[open]);
 function show() {
  const current=groups.find(group=>group.models.some(item=>item.id===selectedId));
  setNumber((current??groups[0]).number);
 }
 function choose(id) {
  dialog.current.close();
  onSelect(id);
 }
 const selected=PERIODIC_TABLE[number-1];
 const available=open?new Map(groups.map(group=>[group.number,group])):null;
 return <>
  <button type="button" className={nav.launch} aria-haspopup="dialog" onClick={show}>
   <svg width="18" height="16" viewBox="0 0 18 16" fill="none" stroke="currentColor" aria-hidden="true">
    <path d="M1 14V2h4v4h4v4h4V2h4v12H1ZM1 10h16M5 6v8m4-4v4m4-4v4"/>
   </svg>
   Periodic Table
  </button>
  <dialog ref={dialog} className={nav.dialog} aria-labelledby={titleId} onClose={()=>setNumber(null)}>
   {open&&<>
    <header className={nav.header}>
     <div>
      <h2 id={titleId}>Periodic Table</h2>
      <p>{groups.length} of 118 elements · {groups.reduce((sum,group)=>sum+group.models.length,0)} isotope models</p>
     </div>
     <button type="button" className={nav.close} aria-label="Close periodic table" onClick={()=>dialog.current.close()}>×</button>
    </header>
    <div className={nav.tools}>
     <div className={nav.legend}><span>Available</span><span>Planned</span></div>
     <select aria-label="Find an available element" value={number} onChange={event=>setNumber(Number(event.target.value))}>
      {groups.map(group=><option key={group.number} value={group.number}>{group.number} · {group.element}</option>)}
     </select>
    </div>
    <ElementGrid available={available} selected={selected} select={setNumber}/>
    <div className={nav.selection}>
     <div aria-live="polite" aria-atomic="true">
      <h3>{selected.element} <span>{selected.symbol}</span></h3>
      <p>{selected.family} · Period {selected.period}{selected.group&&' · Group '+selected.group} · {selected.block}-block</p>
     </div>
     <div className={nav.isotopes} role="group" aria-label={selected.element+' isotopes'}>
      {available.get(number).models.map(item=><button type="button" key={item.id}
       aria-current={item.id===selectedId?'page':undefined} onClick={()=>choose(item.id)}>{item.label}</button>)}
     </div>
    </div>
    <details className={nav.notes}>
     <summary>Classification notes</summary>
     <p>Hydrogen is a group 1 nonmetal. Helium belongs to the noble gases in group 18 and has a filled 1s shell, placing it in the s-block.</p>
     <p>Family boundaries vary. This table places group 12 among the post-transition metals and uses lanthanum and actinium in group 3. The remaining members of the two inset rows form the f-block.</p>
     <p><a href="https://www.nist.gov/system/files/documents/2024/06/25/NIST_periodictable_June24_iupac.pdf" target="_blank" rel="noreferrer">NIST periodic table</a> · <a href="https://iupac.org/project/2015-039-2-200/" target="_blank" rel="noreferrer">IUPAC on group 3</a></p>
    </details>
   </>}
  </dialog>
 </>;
}
