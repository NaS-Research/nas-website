'use client';

import {useEffect,useState} from 'react';
import {startActivityPolling} from '@/lib/admin/activity-poller.mjs';
import {dailyWork,taskGroups} from '@/lib/admin/daily-work.mjs';
import {executionModel,usageTotals,sourceFresh} from '@/lib/admin/agent-tree.mjs';
import ConnectionStatus from './ConnectionStatus';
import LibraryWork from '@/app/account/admin/clinical-entries/Queue';
import s from '@/app/account/admin/clinical-entries/queue.module.css';

const time=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const states={running:'Active',waiting:'Waiting',done:'Completed',failed:'Failed',cancelled:'Cancelled',
  needs_you:'Needs attention',blocked:'Blocked',offline:'Offline',unknown:'Unknown',idle:'Idle'};

function Reports({items}) {
  const [limit,show]=useState(6);
  if(!items.length)return null;
  return <>
    {items.slice(0,limit).map(({job,record,stamp,scheduled})=><details className={s.task} key={job.id}>
      <summary>
        <span><strong>{job.assignment||(job.task==='Task not reported'?job.name:job.task)}</strong>
          <small>{[job.projectName,job.name,Number.isFinite(stamp)?time.format(stamp):null].filter(Boolean).join(' · ')}</small>
        </span>
        <span>{record.stale?'Last report · ':job.historicalRecord?'Historical · ':job.reviewScope==='persisted'?'Saved · ':''}{scheduled?'Scheduled release':states[record.stale?job.reportedStatus:job.status]??'Unknown'}</span>
      </summary>
      <div className={s.info}>
        {record.reason&&<p>{record.reason}</p>}
        {record.nextAction&&<p>{record.nextAction}</p>}
        {record.requiredPerson&&<p>Waiting on {record.requiredPerson}</p>}
        {record.taskUrl&&<a href={record.taskUrl} rel="noreferrer">Open task</a>}
        <small>{[job.source,record.provenance,record.lastActor,record.worker,job.model||job.runtimeModel?executionModel(job):null].filter(Boolean).join(' · ')}</small>
        <small>Task ID <code>{record.id}</code></small>
      </div>
    </details>)}
    {items.length>limit&&<button className={s.text} onClick={()=>show(limit+20)}>Show more ({items.length-limit})</button>}
  </>;
}

function Today({data,connection,now,retry}) {
  const [choice,pick]=useState('');
  const connected=connection.state==='connected';
  const {groups,nodes}=dailyWork(data,now,connected);
  const costs=usageTotals(nodes);
  const focus=choice||['attention','active','planned','unconfirmed'].find(key=>groups[key].length)||'active';
  const metrics=nodes.filter(n=>n.structural&&(n.videoLifecycle||n.progress));
  const fresh=connected&&data?.sources?.some(row=>sourceFresh(row,now));
  const hasSource=data?.sources?.length>0;
  return <section aria-labelledby="today">
    <div className={s.heading}><h2 id="today">Recent work</h2><span>{now?'Today and yesterday · Chicago':''}</span></div>
    <div className={s.metrics}>
      {Object.entries(taskGroups).map(([key,label])=>
        <button type="button" key={key} aria-pressed={key===focus} onClick={()=>pick(key)} disabled={!hasSource}>
          <span>{label}</span><strong>{hasSource?groups[key].length:'—'}</strong>
        </button>)}
    </div>
    {connection.message&&<p role="alert" className={s.note}>{connection.message} <button className={s.text} onClick={retry}>Retry</button></p>}
    {!data?<p className={s.muted} role="status">{connection.state==='connecting'?'Checking activity…':'Activity unavailable.'}</p>:
      !hasSource?<p className={s.muted}>No task feed connected.</p>:<>
        {!fresh&&<p className={s.muted}>Activity reports are stale. Current progress is unknown.</p>}
        {focus==='planned'&&<p className={s.muted}>Queued tasks with a recent status change.</p>}
        <Reports key={focus} items={groups[focus]}/>
        {!groups[focus].length&&<p className={s.muted}>No matching work reported in this window.</p>}
      </>}
    {Boolean(groups.completed.length)&&<details className={s.group}>
      <summary>Completed today and yesterday <span>{groups.completed.length}</span></summary>
      <Reports items={groups.completed}/>
    </details>}
    {Boolean(groups.releases.length)&&<details className={s.group}>
      <summary>Scheduled releases <span>{groups.releases.length}</span></summary>
      <Reports items={groups.releases}/>
    </details>}
    <details className={s.evidence}>
      <summary>Activity reports and coverage</summary>
      <ConnectionStatus sources={data?.sources||[]} now={now||0} connection={connection}/>
      {(costs.actualCount>0||costs.estimateCount>0)&&<p>{costs.actualCount>0?'Paid $'+costs.actualUsd.toFixed(2)+' ':''}{costs.estimateCount>0?'Estimated $'+costs.estimateUsd.toFixed(2):''}</p>}
      {metrics.map(node=><details key={node.id}><summary>{node.name}</summary>
        <div className={s.info}>
          {node.videoLifecycle&&<><p>{node.videoLifecycle.operationName||node.videoLifecycle.pipelineId} · {node.videoLifecycle.fresh&&connected?'Admitted, awaiting start':'Last report only'}</p>
            <p>{node.videoLifecycle.sourceProjectName} {node.videoLifecycle.responsibleRole}</p>
            <small>{node.videoLifecycle.operationId} {node.videoLifecycle.recordedAt}</small></>}
          {node.progress&&<><p>{node.progress.reportedState} · {node.progress.fresh&&connected?'Current report':'Awaiting a current report'}</p>
            <p>{node.progress.currentTask?.title}</p>
            {node.progress.blockers?.map((item,i)=><p key={i}>{item.task_id} · {item.reason}</p>)}
            {node.progress.completedDeliverables?.map((item,i)=><small key={i}>{item.task_id} · {item.path}</small>)}</>}
        </div></details>)}
      <Reports items={groups.reports}/>
    </details>
  </section>;
}

export default function ActivityConsole(){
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
    <header className={s.top}><div><a href="/account">NaS Admin</a><h1>Dashboard</h1></div>
      <a href="/account/admin/modules">Module archive</a>
    </header>
    <Today data={data} now={now} connection={connection} retry={refresh}/>
    <LibraryWork key={retry} refreshActivity={refresh}/>
  </div>;
}
