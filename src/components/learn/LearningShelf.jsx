"use client";
import {useEffect,useRef,useState} from 'react';
import {sendLearning,useLearningRows} from './LearningSession';
import ModuleCover from './ModuleCover';
import './learning-shelf.css';

function legacyRecords(entries,rows){
  const records=[];
  for(const item of entries){
    const module=item.href.split('/').pop();
    if(rows.some(row=>row.module===module)) continue;
    try{
      const key='nas.learn.'+(module==='respiratory'?'preview.':'')+module+'.v1';
      const state=JSON.parse(localStorage.getItem(key));
      if(state && (state.saved || state.visited?.length || state.latest)) records.push({module,key,state,title:item.title});
    }catch{}
  }
  return records;
}
function ImportProgress({entries,data,refresh}){
  const [records,setRecords]=useState([]);
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  useEffect(()=>{setRecords(legacyRecords(entries,data.rows));},[entries,data]);
  async function bring({state,key,module}){
    setBusy(true);
    try{
      await sendLearning({state,module,userId:data.userId,revision:0});
      if(localStorage.getItem(key)===JSON.stringify(state))localStorage.removeItem(key);
      setMessage('Progress added to your NaS account.');
      refresh();
    }catch{setMessage('Couldn’t import this module. Refresh and check your account.');}
    finally{setBusy(false);}
  }
  return <>
    {records.length>0 && <details className="learn-import">
      <summary>Import earlier progress</summary>
      <p>Only import lessons you studied on this device. Each import moves that module’s saved work to your signed-in NaS account.</p>
      {records.map(record=><div key={record.module}><span>{record.title}</span><button disabled={busy} onClick={()=>bring(record)}>Import</button></div>)}
    </details>}
    {message && <p role="status">{message}</p>}
  </>;
}
function ResumeCard({row,item}){
  const {completed,total,lesson,lessonNo,question,href,score,count}=row;
  const review=completed===total;
  return <a className="learn-resume" href={href}>
    <div className="learn-resume__art"><ModuleCover cover={item.cover} alt="" sizes="(max-width:640px) 90px, 200px"/></div>
    <div className="learn-resume__info">
      <span className="learn-subject">{item.subject}</span>
      <h3>{item.title}</h3>
      <p>{review?'All quizzes finished':(total>1?'Lesson '+lessonNo+' · ':'')+lesson}{question?' · Question '+question:''}</p>
    </div>
    <div className="learn-resume__status">
      <div className="learn-meter" aria-hidden="true">{Array.from({length:total},(_,i)=><span key={i} className={i<completed?'filled':''}/>)}</div>
      <span>{review?score+' of '+count+' correct · 90% for mastery':completed+' of '+total+(total===1?' lesson':' lessons')+' completed'}</span>
    </div>
    <span className="learn-resume__action">{review?'Review':'Resume'} <span aria-hidden="true">→</span></span>
  </a>;
}
const shelfLimit = 5;

export default function LearningShelf({entries}){
  const [data,refresh]=useLearningRows();
  const [index,setIndex]=useState(0);
  const [expanded,setExpanded]=useState(false);
  const [notice,setNotice]=useState(null);
  const [saving,setSaving]=useState(false);
  const rail=useRef(null);
  const find=row=>entries.find(item=>item.href==='/institute/'+row.module);
  const rows=(data?.rows || []).filter(row=>row.started && find(row));
  const unfinished=rows.filter(row=>!row.mastered && !row.hidden);
  const complete=rows.filter(row=>row.mastered);
  const overflow=unfinished.length>shelfLimit;
  const all=overflow && expanded;
  const active=all ? unfinished : unfinished.slice(0,shelfLimit);
  const order=active.map(row=>row.module).join();
  useEffect(()=>{setIndex(0);},[order,all]);
  useEffect(()=>{if(!overflow)setExpanded(false);},[overflow]);
  useEffect(()=>{setNotice(null);},[data?.userId]);
  if(!data) return null;
  if(data.error) return <p className="learn-import">Couldn’t load your progress. <button onClick={refresh}>Try again</button></p>;
  function move(delta){
    const next=rail.current.children[index+delta];
    if(next) rail.current.scrollTo({left:next.offsetLeft,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  async function visibility(row,hidden){
    setSaving(true);
    try {
      const {revision}=await sendLearning({userId:data.userId,module:row.module,revision:row.revision,hidden});
      setNotice(hidden?{title:find(row).title, module:row.module, revision}:null);
      refresh();
    } catch {
      setNotice({error:'Couldn’t update this list. Refresh and try again.'});
      refresh();
    } finally {setSaving(false);}
  }
  return <>
    {active.length>0 && <section className="learn-shelf" aria-label="Continue learning" aria-roledescription={all?undefined:'carousel'}>
      <div className="learn-shelf__head"><h2>Continue learning</h2>
        {active.length>1 && <div className="learn-controls">
          {overflow && <button className="learn-expand" aria-expanded={all} aria-controls="continue-modules"
            onClick={()=>setExpanded(!all)}>{all?'Show fewer':'View all'}</button>}
          {!all && <>
            <span aria-live="polite">{Math.min(index+1,active.length)} / {active.length}</span>
            <button aria-label="Previous module" disabled={!index} onClick={()=>move(-1)}>‹</button>
            <button aria-label="Next module" disabled={index>=active.length-1} onClick={()=>move(1)}>›</button>
          </>}
        </div>}
      </div>
      <div id="continue-modules" className={all?'learn-list':'learn-rail'} key={order} ref={rail}
        onScroll={e=>{const el=e.currentTarget;setIndex(Math.round(el.scrollLeft/(el.children[1]?.offsetLeft||el.clientWidth)));}}>
        {active.map(row=>{
          const item=find(row);
          return <div className="learn-slide" key={row.module}>
            <ResumeCard row={row} item={item}/>
            <button type="button" className="learn-hide" aria-label={'Hide '+item.title+' from Continue learning'}
              title="Hide from Continue learning" disabled={saving} onClick={()=>visibility(row,true)}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><path d="M4 4l8 8m0-8-8 8"/></svg>
            </button>
          </div>;
        })}
      </div>
    </section>}
    {notice && <div className="learn-undo" role="status">
      <span>{notice.error || <>Hidden from Continue learning. Your progress in <strong>{notice.title}</strong> is saved.</>}</span>
      {!notice.error && <button disabled={saving} onClick={()=>visibility(notice,false)}>Undo</button>}
      <button aria-label="Dismiss" onClick={()=>setNotice(null)}>×</button>
    </div>}
    {complete.length>0 && <details className="learn-complete">
      <summary>Completed <span>{complete.length}</span></summary>
      {complete.map(row=><a key={row.module} href={row.href}><ModuleCover cover={find(row).cover} alt="" sizes="56px"/><span>{find(row).title}</span><small>Mastered · {Math.round(100*row.score/row.count)}%</small><span aria-hidden="true">→</span></a>)}
    </details>}
    <ImportProgress entries={entries} data={data} refresh={refresh}/>
    {rows.length>0 && <h2 className="learn-all">All modules</h2>}
  </>;
}
