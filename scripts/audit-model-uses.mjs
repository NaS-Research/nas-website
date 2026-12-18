// Read-only inventory. Keep reports outside public/. Run from the website root.
// npm run --silent audit:model-uses [-- --online] > ../model-review.md
import {readFileSync,readdirSync} from 'node:fs';
import {PUBLIC_STUDIO_MODELS as models} from '../src/lib/anatomy-studio/public-registry.mjs';
import {appearanceModelIds,modelAppearances} from '../src/lib/anatomy-studio/model-appearances.mjs';
import {publicLearningModules} from '../src/lib/publicLearningModules.mjs';
import {guestDrugLibraryHref} from '../src/lib/auth/guest-drug-library.mjs';
import {learningChannelId,parseRegularVideoPage,regularVideoURL,youtubePageData} from '../src/lib/learningVideoCollection.mjs';

const rows=appearanceModelIds.flatMap(id=>modelAppearances(id).map(row=>({...row,id})));
const films=rows.filter(row=>row.kind==='video');
const links=new Set(rows.map(row=>row.href.split('#')[0]));
const findings=[];
const names=new Map(models.map(model=>[model.id,model.label]));
const label=title=>String(title).replace(/[|[\]<>]/g,' ').replace(/\s+/g,' ').trim();
const section=name=>console.log('\n## '+name+'\n');
const check=(ok,message)=>{if(!ok)findings.push(message)};
const tally=kind=>rows.filter(row=>row.kind===kind).length;
console.log('# Featured in · Model Library review\n');
console.log(new Date().toISOString().slice(0,10)+' UTC · '+models.length+' public models · '+appearanceModelIds.length+' with verified uses · '+rows.length+' appearances\n');
console.log(tally('lesson')+' lesson links · '+tally('resource')+' resource links · '+tally('research')+' research links · '+tally('drug')+' Drug Library links · '+tally('video')+' film links to '+new Set(films.map(row=>row.href)).size+' videos and Shorts.');
console.log('\nA matching subject or a link to Studio alone is a lead. Verify the model in the work or a documented render or export, confirm the destination is listed, and record the exact section or public film ID before adding a row.');
for(const id of appearanceModelIds)check(names.has(id),'Model removed from public registry — '+id);
for(const entry of publicLearningModules){
 check(links.has(entry.href),'Review module for model uses — '+entry.title);
}
// Scan source outside the model viewer. A file may support a dynamic route or
// an unlisted page. It can generate a private review lead, never a public link.
const signals=new Set();
const files=readdirSync('src',{recursive:true}).filter(file=>/\.(?:[cm]?[jt]sx?|json)$/.test(file)
 && !/(^|\/)(preview|anatomy-studio|anatomy-release-preview|node_modules)\//.test(file));
const keyed=new Map(models.map(m=>[m.sourceSHA256,m.id]));
for(const file of files){
 const text=readFileSync('src/'+file,'utf8');
 const path=file.startsWith('app/')?'/'+file.split('/').slice(1,-1).join('/'):'';
 const ids=new Set();
 for(const match of text.matchAll(/[a-f0-9]{64}/g))if(keyed.has(match[0]))ids.add(keyed.get(match[0]));
 for(const match of text.matchAll(/(?:\?model=|\/models\/|modelId[=:]\s*["'])([a-z0-9-]+)/g))if(names.has(match[1]))ids.add(match[1]);
 if(/PUBLIC_STUDIO_(MODELS|ORGANS)/.test(text)){
  for(const match of text.matchAll(/["']([a-z0-9-]+)["']/g))if(names.has(match[1]))ids.add(match[1]);
 }
 for(const id of ids){
  if(!rows.some(row=>row.id===id&&row.href.split('#')[0]===path))signals.add(id+' — '+file);
 }
 if(!ids.size && /\.glb\b|PUBLIC_STUDIO_MODELS|<InteractiveModel\b/.test(text) && !links.has(path))signals.add('Inspect asset — '+file);
}

const snapshot=process.argv.indexOf('--video-index');
let videos=[];
if(snapshot!==-1)videos=JSON.parse(readFileSync(process.argv[snapshot+1],'utf8'));
async function get(url){
 const res=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(18000)});
 if(res.status!==200)throw Error('HTTP '+res.status);
 return res.text();
}
if(process.argv.includes('--online')){
 for(const tab of ['videos','shorts']){
  try{
   const html=await get(regularVideoURL.replace('/videos','/'+tab));
   const data=youtubePageData(html);
   if(data.metadata?.channelMetadataRenderer?.externalId!==learningChannelId)throw Error('Unexpected channel');
   const selected=data.contents?.twoColumnBrowseResultsRenderer?.tabs?.find(t=>t.tabRenderer?.selected)?.tabRenderer;
   const grid=selected?.content?.richGridRenderer?.contents;
   if(!Array.isArray(grid)||!selected.endpoint?.commandMetadata?.webCommandMetadata?.url?.split('?')[0].endsWith('/'+tab))throw Error('Missing channel tab');
   const items=tab==='videos'?parseRegularVideoPage(html):grid.flatMap(row=>{
    const item=row.richItemRenderer?.content?.shortsLockupViewModel;
    const id=item?.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId;
    const title=item?.overlayMetadata?.primaryText?.content;
    return /^[\w-]{11}$/.test(id)&&title?[{id,title,short:true}]:[];
   });
   check(items.length,'Empty YouTube tab — '+tab);
   check(!grid.some(row=>row.continuationItemRenderer),'Further YouTube pages need review — '+tab);
   videos=[...videos.filter(item=>Boolean(item.short)!==(tab==='shorts')),...items];
  }catch(error){findings.push('YouTube '+tab+' unavailable — '+error.message)}
 }
 const checked=new Set();
 for(const path of links){
  if(!path.startsWith('/'))continue;
  try{
   const response=await fetch('https://nasresearch.bio'+path,{redirect:'manual',signal:AbortSignal.timeout(12000)});
   if(path.startsWith('/learn/')){
    const location=new URL(response.headers.get('location')||'/',response.url);
    const guest=guestDrugLibraryHref(path);
    const destination=guest ? location.pathname===guest : location.pathname==='/login'&&location.searchParams.get('next')===path;
    check([302,303,307,308].includes(response.status)&&location.origin==='https://nasresearch.bio'&&destination,'Check guest redirect — '+path);
    if(guest){
     const html=await get('https://nasresearch.bio'+guest);
     for(const row of rows.filter(item=>item.href.split('#')[0]===path)){
      check(html.includes('id="'+row.href.split('#')[1]+'"'),'Missing drug gallery — '+row.href);
     }
    }
    await response.body?.cancel();
   }else{
    const html=await response.text();
    check(response.ok,'Page unavailable — '+path);
    for(const row of rows.filter(row=>row.href.split('#')[0]===path)){
     const anchor=row.href.split('#')[1];
     if(anchor)check(html.includes('id="'+anchor+'"'),'Missing section — '+row.href);
     if(path==='/research/introducing-nas-3d-studio'&&!anchor)check(html.includes('octopus-arm.webp'),'Check research header film');
     if(path==='/research/introducing-nas-3d-studio'&&anchor)check(html.includes('data-announcement-model="'+row.id+'"'),'Missing gallery item — '+row.id);
    }
   }
   checked.add(path);
  }catch(error){findings.push(path+' — '+error.message)}
 }
 for(const film of new Map(films.map(row=>[row.href,row])).values()){
  check(videos.some(v=>film.href.endsWith('='+v.id)),'Film absent from public listings — '+film.title);
  try{
   const info=JSON.parse(await get('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent(film.href)));
   check(info.title===film.title&&info.author_name==='NaS Institute','Check film title and channel — '+film.id);
  }catch(error){findings.push('Film '+film.id+' — '+error.message)}
 }
 console.log('\nChecked '+checked.size+' site routes as a guest. Lesson section names are tested separately against the module code. Signed-in playback requires a separate check.');
}
section('Review queue');
console.log(findings.length?findings.map(item=>'- '+label(item)).join('\n'):'No issues in the checks run. '+(process.argv.includes('--online')?'':'Live URLs were not checked in this run.'));
section('Models without confirmed appearances');
console.log('A standalone model can stay here without showing an empty menu. Check production records for derivatives before linking any films.\n');
for(const model of models.filter(m=>!modelAppearances(m.id).length))console.log('- [ ] '+label(model.label)+' · '+model.id);
section('Source files to inspect');
console.log('These automated matches can include related links, unlisted work, loaders or unrelated assets. Never publish them directly. Scanned '+files.length+' source files.\n');
for(const signal of [...signals].sort())console.log('- '+label(signal));
section('Films without confirmed appearances');
console.log(videos.length?'Reviewed channel listings for '+videos.filter(v=>!v.short).length+' videos and '+videos.filter(v=>v.short).length+' Shorts. Listed below are titles without confirmed model links.\n':'Run with --online to inspect the public channel.\n');
for(const {id,title} of videos)if(/^[\w-]{11}$/.test(id)&&!films.some(row=>row.href.endsWith('='+id)))console.log('- [ ] ['+label(title)+'](https://www.youtube.com/watch?v='+id+')');
section('Verified appearances');
console.log('| Model | Destination | Section or channel |\n|---|---|---|');
for(const model of models) for(const row of modelAppearances(model.id))console.log('| '+label(model.label)+' | ['+label(row.title)+']('+new URL(row.href,'https://nasresearch.bio').href+') | '+label(row.detail)+' |');
if(findings.length)process.exitCode=1;
