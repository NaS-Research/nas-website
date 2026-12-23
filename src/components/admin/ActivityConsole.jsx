'use client';

import {useEffect,useState} from 'react';
import {startActivityPolling} from '@/lib/admin/activity-poller.mjs';
import {dailyWork,taskGroups} from '@/lib/admin/daily-work.mjs';
import {sourceFresh} from '@/lib/admin/agent-tree.mjs';
import LibraryWork from '@/app/account/admin/clinical-entries/Queue';
import WorkChecklist from './WorkChecklist';
import s from '@/app/account/admin/clinical-entries/queue.module.css';

const time=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const states={running:'Active',waiting:'Waiting',failed:'Failed',needs_you:'Needs attention',blocked:'Blocked'};

function Today({data,connected,now}) {
  const [choice,pick]=useState('');
  if(!connected||!now||!data?.sources?.some(row=>sourceFresh(row,now)))return null;
  const {groups}=dailyWork(data,now,true);
  // A live connection does not make a historical job or an old observation current.
  const sections=['attention','active','planned'].map(key=>({
    key,items:groups[key].filter(({job,record})=>!record.stale&&sourceFresh({received_at:job.observedAt},now)
      &&(job.assignment||job.task!=='Task not reported'||job.name!=='Unnamed worker'))
  })).filter(section=>section.items.length);
  if(!sections.length)return null;
  const selected=sections.find(section=>section.key===choice)??sections[0];
  return <section aria-labelledby="today">
    <div className={s.heading}><h2 id="today">Recent work</h2><span>Today and yesterday · Chicago</span></div>
    {sections.length>1&&<div className={s.metrics}>
      {sections.map(({key,items})=><button type="button" key={key} aria-pressed={key===selected.key} onClick={()=>pick(key)}>
        <span>{taskGroups[key]}</span><strong>{items.length}</strong>
      </button>)}
    </div>}
    {selected.items.map(({job,record,stamp})=><details className={s.task} key={job.id}>
      <summary>
        <span><strong>{job.assignment||(job.task==='Task not reported'?job.name:job.task)}</strong>
          <small>{[job.projectName,time.format(stamp)].filter(Boolean).join(' · ')}</small>
        </span>
        <span>{states[job.status]}</span>
      </summary>
      <div className={s.info}>
        {record.reason&&<p>{record.reason}</p>}
        {record.nextAction&&<p>{record.nextAction}</p>}
        {record.requiredPerson&&<p>Waiting on {record.requiredPerson}</p>}
        {record.taskUrl&&<a href={record.taskUrl} rel="noreferrer">Open task</a>}
        <small>Task ID <code>{record.id}</code></small>
      </div>
    </details>)}
  </section>;
}

export default function ActivityConsole({initialNow,checklistReports}){
  const [data,setData]=useState(null),[now,setNow]=useState(null),[retry,setRetry]=useState(0);
  const [connection,setConnection]=useState({state:'connecting',message:''});
  const [visible,display]=useState(true);
  useEffect(()=>{
    const clear=()=>{setData(null);display(false);};
    const restore=()=>{if(document.hidden)clear();else display(true);};
    document.addEventListener('visibilitychange',restore);
    window.addEventListener('pagehide',clear);
    window.addEventListener('pageshow',restore);
    restore();
    return ()=>{
      document.removeEventListener('visibilitychange',restore);
      window.removeEventListener('pagehide',clear);
      window.removeEventListener('pageshow',restore);
    };
  },[]);
  useEffect(()=>{
    if(!visible)return;
    setNow(Date.now());
    setConnection({state:'connecting',message:''});
    const stop=startActivityPolling({
      onSnapshot:next=>{if(!document.hidden)setData(next);setNow(Date.now());},
      onState:state=>{setConnection(previous=>({...previous,...state}));setNow(Date.now());},
      onAuthLost:()=>setData(null)
    });
    const clock=setInterval(()=>setNow(Date.now()),10000);
    return()=>{stop();clearInterval(clock);};
  },[retry,visible]);
  const refresh=()=>setRetry(n=>n+1);
  if(!visible)return null;
  if(connection.state==='unauthorized')return <div className={'nas-shell '+s.page}>Session unavailable. <a href="/login">Sign in</a></div>;
  return <div className={'nas-shell '+s.page}>
    <header className={s.top}><div><a href="/institute">NaS Admin</a><h1>Dashboard</h1></div>
      <a href="/account/admin/modules">Module archive</a>
    </header>
    <WorkChecklist initialNow={initialNow} now={now} reports={checklistReports} snapshots={data?.sources}/>
    <Today data={data} now={now} connected={connection.state==='connected'}/>
    <LibraryWork key={retry} refreshActivity={refresh}/>
  </div>;
}
