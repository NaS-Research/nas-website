import {activityNodes,departmentTree,blockerRecord} from './agent-tree.mjs';

const day=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'});
export const taskGroups={planned:'Waiting',active:'Active',attention:'Needs attention',unconfirmed:'Check status'};

// Compare civil dates, including 23- and 25-hour days around Chicago DST changes.
function calendarDate(timestamp){
  const {year,month,day:d}=Object.fromEntries(day.formatToParts(timestamp).map(p=>[p.type,p.value]));
  return Date.UTC(year,month-1,d);
}

export function dailyWork(data,now=Date.now(),connected=true){
  const rows=data?.sources ?? [];
  const jobs=activityNodes(rows,now);
  const nodes=departmentTree(data?.organization,jobs,rows,now);
  const groups={planned:[],active:[],attention:[],unconfirmed:[],completed:[],reports:[],releases:[]};
  const today=calendarDate(now);
  const seen=new Set();
  const schedules=new Map();
  for(const row of rows){
    for(const task of Array.isArray(row.payload?.jobs)?row.payload.jobs.slice(0,100):[]){
      // A future release needs an explicit source record, never a date parsed from a title.
      if(task.releaseStatus==='scheduled'&&typeof task.releaseAt==='string'&&
        /(?:Z|[+-]\d\d:\d\d)$/.test(task.releaseAt)&&Date.parse(task.releaseAt)>now)
        schedules.set(row.device+':'+task.id,Date.parse(task.releaseAt));
    }
  }
  for(const job of nodes.filter(n=>!n.structural).sort((a,b)=>(Date.parse(b.stateChangedAt)||0)-(Date.parse(a.stateChangedAt)||0))){
    const record=blockerRecord(job,!connected);
    const key=(job.sourceRuntime||job.source)+':'+record.id;
    if(seen.has(key))continue;
    seen.add(key);
    // observedAt, received_at and heartbeatAt describe an observer, not progress.
    const stamp=Date.parse(job.stateChangedAt);
    const recent=Number.isFinite(stamp)&&stamp<=now&&calendarDate(stamp)>=today-86400000;
    const state=job.reportedStatus;
    let group='reports';
    if(recent&&!job.historicalRecord){
      if(state==='done')group='completed';
      else if(['failed','needs_you','blocked','running','waiting'].includes(state)){
        if(record.stale)group='unconfirmed';
        else if(state==='running')group='active';
        else if(state==='waiting')group='planned';
        else group='attention';
      }
    }
    if(state==='done'&&schedules.has(job.id))
      groups.releases.push({job,record,stamp:schedules.get(job.id),scheduled:true});
    groups[group].push({job,record,stamp});
  }
  for(const list of Object.values(groups))list.sort((a,b)=>(b.stamp||0)-(a.stamp||0));
  return {groups,nodes};
}
