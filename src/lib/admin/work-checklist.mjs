const zone = 'America/Chicago';
const dayFormat = new Intl.DateTimeFormat('en-CA', {timeZone:zone, year:'numeric', month:'2-digit', day:'2-digit'});
const chicagoTime = new Intl.DateTimeFormat('en-US', {timeZone:zone, month:'short', day:'numeric', hour:'numeric', minute:'2-digit', timeZoneName:'short'});
const groups = [
  ['video','Video production'], ['learn','Learn modules'], ['terminology','Medical Terminology'],
  ['conditions','Conditions'], ['signs','Clinical Signs'], ['drug','Drug Library covers'],
  ['research','Research'], ['biobank','BioBank and 3D Studio'], ['community','Community'],
  ['release','Release and metadata'], ['audit','Website audit'], ['website','Website']
];
const statusKeys = ['done','working','blocked','planned','unknown'];
export const statusLabels = {done:'Done', working:'In progress', blocked:'Blocked', planned:'Planned', unknown:'Awaiting verification'};
export const releaseLabels = {scheduled:'Scheduled', published:'Published'};
export const languages = ['English','Arabic','French','Hindi','Kiswahili','Mandarin','Portuguese','Spanish'];

export function chicagoDay(value) {
  const parts = Object.fromEntries(dayFormat.formatToParts(value).map(({type,value}) => [type,value]));
  return parts.year+'-'+parts.month+'-'+parts.day;
}

export function validDay(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
}

export function formatWorkTime(value) {
  return chicagoTime.format(new Date(value));
}

export function videoWork(id, title) {
  return ['Main','Short'].flatMap(format => languages.map(language => ({
    id:[id,format,language].join('-').toLowerCase(), group:'video', title:format+' · '+language, project:title
  })));
}

const trackedTargets = [
  ['learn-module','learn','Complete a module, narration and QA'],
  ['terminology-batch','terminology','Verify and register new dictionary entries'],
  ['condition','conditions','Verify a Conditions Library entry'],
  ['clinical-sign','signs','Verify a Clinical Signs entry'],
  ['drug-cover','drug','Verify a Drug Library cover'],
  ['research-article','research','Review the article'],
  ['research-data','research','Verify data and figures'],
  ['research-audio','research','Verify narration'],
  ['biobank-model','biobank','Verify a buyer-ready model or package'],
  ['community-post','community','Verify Community posts'],
  ['community-quiz','community','Verify Community quizzes'],
  ['release-metadata','release','Verify release links and metadata'],
  ['audit-review','audit','Verify public pages and routes'],
  ['audit-contextual-links','audit','Review and link terms in body copy'],
  ['audit-signed-in-qa','audit','Verify member and owner behavior'],
  ['audit-deployment','audit','Verify approved audit fixes in production'],
  ['website-task','website','Verify a website change']
].map(([id,group,title]) => ({id,group,title}));

const text = (v, max) => typeof v === 'string' && v.trim() && v.length <= max && !/[\u0000-\u001f]/.test(v);
const safeDate = v => typeof v === 'string' && /(?:Z|[+-]\d\d:\d\d)$/.test(v) && Number.isFinite(Date.parse(v));

function evidenceUrl(url) {
  if (!url) return null;
  try {
    const value = new URL(url);
    if (value.protocol !== 'https:' || value.username || value.password ||
        !['nasresearch.bio','www.youtube.com','youtube.com','youtu.be'].includes(value.hostname) ||
        Array.from(value.searchParams.keys()).some(k => !['v','case'].includes(k))) return null;
    return value.href;
  } catch { return null; }
}

function readRecord(row, observedAt) {
  if (!validDay(row?.day) || !text(row.id,120) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.id) ||
      !groups.some(([key]) => key === row.group) || !text(row.title,150) ||
      (row.project != null && !text(row.project,120)) || !statusKeys.includes(row.status)) return null;
  if (!safeDate(row.at) || Date.parse(row.at) > observedAt || chicagoDay(Date.parse(row.at)) < row.day ||
      !text(row.evidence,450) || !text(row.source,120)) return null;
  const release = Object.hasOwn(releaseLabels, row.release) ? row.release : null;
  return {day:row.day,id:row.id,group:row.group,title:row.title,project:row.project??null,status:row.status,
    at:row.at,evidence:row.evidence,source:row.source,href:evidenceUrl(row.href),release,
    builtDay:row.group==='video' && row.status==='done' && validDay(row.builtDay) &&
      row.builtDay<=row.day ? row.builtDay : null};
}

// This is an explicit reporting contract. General activity completion and YouTube
// scheduling alone never satisfy a production build or any other checklist target.
export function workReports(snapshots, now) {
  const records = [];
  for (const snapshot of snapshots ?? []) {
    const report = snapshot?.payload?.dailyChecklist;
    const received = Date.parse(snapshot?.received_at);
    if (report?.version !== 1 || !Array.isArray(report.records) || !Number.isFinite(received) || received > now+30000) continue;
    for (const row of report.records.slice(0,500)) {
      const verified = readRecord(row, Math.min(received,now));
      if (verified) records.push(verified);
    }
  }
  return records;
}

export function checklistForDay(day, today, snapshots, sources, now, plans = trackedTargets) {
  const active = day === today;
  const rows = new Map();
  const recorded = [...sources.flatMap(row => readRecord(row,now) ?? []), ...workReports(snapshots,now)];
  if (active) {
    const hasVideoPlan = recorded.some(row => row.day===day && row.group==='video');
    const targets = hasVideoPlan ? plans : [...videoWork('daily-production','Daily production'),...plans];
    for (const target of targets) rows.set(target.id,{...target,status:'unknown'});
  }
  for (const row of recorded) {
    if (row.day !== day) continue;
    const previous = rows.get(row.id);
    if (previous?.at && Date.parse(previous.at) >= Date.parse(row.at)) continue;
    rows.set(row.id,row);
  }
  const items = [...rows.values()];
  const byStatus = Object.fromEntries(statusKeys.map(key => [key,items.filter(row => row.status===key).length]));
  const builds = new Set(items.filter(row => row.builtDay===day).map(row => row.id)).size;
  return {
    groups:groups.map(([id,label])=>({id,label,items:items.filter(row=>row.group===id)})).filter(group=>group.items.length),
    dates:[...new Set(recorded.map(row=>row.day))].sort().reverse(),
    total:items.length, ...byStatus, remaining:items.length-byStatus.done, builds
  };
}

export const dailyTargets = trackedTargets;
