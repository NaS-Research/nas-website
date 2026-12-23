'use client';

import {useEffect,useState} from 'react';
import {chicagoDay,checklistForDay,formatWorkTime,releaseLabels,statusLabels,validDay} from '@/lib/admin/work-checklist.mjs';
import styles from './work-checklist.module.css';

const metrics = [
  ['done','Done'],['working','In progress'],['blocked','Blocked'],['remaining','Remaining'],['unknown','Awaiting verification']
];

function WorkItem({item}) {
  return <details className={styles.item}>
    <summary className={styles.itemSummary}>
      <span>
        <strong>{item.title}</strong>
        {item.project && <small>{item.project}</small>}
      </span>
      <span className={styles.badges}>
        {item.release && <span>{releaseLabels[item.release]}</span>}
        <span className={styles.status} data-status={item.status}>{statusLabels[item.status]}</span>
      </span>
    </summary>
    <div className={styles.evidence}>
      <p>{item.evidence || 'No verified report for this target.'}</p>
      {item.source && <small>{item.source} · <time dateTime={item.at}>{formatWorkTime(item.at)}</time></small>}
      {item.href && <a href={item.href}>View evidence</a>}
    </div>
  </details>;
}

export default function WorkChecklist({now, initialNow, reports, snapshots}) {
  const [selected,setSelected] = useState(null);
  const clock = now ?? initialNow;
  const today = chicagoDay(clock);
  const day = selected ?? today;
  const [archive,setArchive] = useState(null);
  useEffect(()=>{
    const controller = new AbortController();
    fetch('/api/admin/work-checklist?date='+encodeURIComponent(day),{cache:'no-store',signal:controller.signal})
      .then(async response=>{
        if (!response.ok) return {date:day,records:[],dates:[],unavailable:true};
        return response.json();
      })
      .then(result=>{if (!controller.signal.aborted) setArchive(result);})
      .catch(()=>{if (!controller.signal.aborted) setArchive({date:day,records:[],dates:[],unavailable:true});});
    return ()=>controller.abort();
  },[day]);
  const dated = archive?.date===day ? archive : null;
  const summary = checklistForDay(day,today,snapshots,[...reports,...(dated?.records??[])],clock);
  const dates = [...new Set([...summary.dates,...(archive?.dates??[])])].sort().reverse();
  return <section aria-labelledby="work-checklist-heading" className={styles.panel}>
    <header className={styles.header}>
      <div><h2 id="work-checklist-heading">Today’s work</h2><p>Daily checklist · America/Chicago</p></div>
      <div className={styles.dateControls}>
        <label htmlFor="work-checklist-date">Work date</label>
        <input id="work-checklist-date" type="date" value={day} max={today} onChange={event => {
          const next = event.target.value;
          if (validDay(next) && next<=today) setSelected(next===today ? null : next);
        }}/>
        {selected && <button type="button" onClick={()=>setSelected(null)}>Today</button>}
      </div>
    </header>
    {summary.total ? <>
      <div className={styles.progress}>
        <span><strong>{summary.done}</strong> of {summary.total} complete</span>
        <progress value={summary.done} max={summary.total} aria-label="Daily checklist progress"/>
        {summary.groups.some(group=>group.id==='video') && <small>{summary.builds} verified video {summary.builds===1?'build':'builds'} on this date</small>}
      </div>
      <dl className={styles.metrics}>
        {metrics.map(([key,label])=><div key={key}><dt>{label}</dt><dd>{summary[key]}</dd></div>)}
      </dl>
      <div className={styles.groups} key={day}>
        {summary.groups.map(group=><details className={styles.group} key={group.id}>
          <summary className={styles.groupSummary}>
            <span>{group.label}</span>
            <small>{group.items.filter(item=>item.status==='done').length}/{group.items.length} complete</small>
          </summary>
          {group.items.map(item=><WorkItem key={item.id} item={item}/>)}
        </details>)}
      </div>
    </> : <p className={styles.empty}>{!dated ? 'Checking the work history…' : dated.unavailable ? 'Work history is temporarily unavailable.' : 'No verified work was recorded for this date.'}</p>}
    {dated?.unavailable && summary.total>0 && <p className={styles.empty}>Saved history is unavailable. Showing verified reports currently on hand.</p>}
    {dates.some(date=>date!==today) && <details className={styles.history}>
      <summary>Recorded dates</summary>
      <ul>{dates.map(date=><li key={date}>
        <button type="button" aria-pressed={date===day} onClick={()=>setSelected(date===today ? null : date)}>{date}</button>
      </li>)}</ul>
    </details>}
  </section>;
}
