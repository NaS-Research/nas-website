import {test} from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
import {film,reviewedFilm} from '../../src/app/learn/pharmacogenomics/film.mjs';
import {entry,sections} from '../../src/app/learn/pharmacogenomics/catalog.mjs';
import {instituteToolPath,instituteReturnPath} from '../../src/lib/auth/institute-access.mjs';
import * as api from '../../src/app/learn/pharmacogenomics/progress.mjs';
register('../learning-catalog-loader.mjs',import.meta.url);
const {normalize}=await import('../../src/lib/learning/summary.mjs');
const {publicLearningModules}=await import('../../src/lib/publicLearningModules.mjs');
const slug='pharmacogenomics';
const src=name=>readFileSync(new URL('../../src/'+name,import.meta.url),'utf8');
test('Institute URL, aliases, sign-in and progress agree with the PGx release gate',()=>{
  assert.equal(entry.href,'/institute/'+slug);
  assert.match(src('app/institute/(learning)/'+slug+'/page.jsx'),/learn\/pharmacogenomics\/page/);
  assert.match(src('app/learn/'+slug+'/page.jsx'),/if\s*\(!film\) notFound\(\)/);
  assert.equal(publicLearningModules.filter(e=>e.href===entry.href).length,film?1:0);
  for(const prefix of ['/learn/','/institute/']){
    assert(instituteToolPath(prefix+slug));
    assert(src('proxy.js').includes("'"+prefix+slug+"'"));
    for(const id of sections)assert.equal(instituteReturnPath(prefix+slug+'#'+id),entry.href+'#'+id);
  }
  const state=api.ensureQuizzes(api.emptyProgress());
  for(const id of sections){
    state.visited.push(id);state.last=id;
    const row=normalize(slug,state);
    if(!film)assert.equal(row,null);
    else assert.equal(row.card.href,entry.href+'#'+id);
  }
});
test('the English film requires the exact approved ID, public evidence and Chicago noon',()=>{
 const id='dgwV6DQ9UWw';
 // Local validation fixture only. No approval or film metadata is written.
 const fixture={id,watchUrl:'https://www.youtube.com/watch?v='+id,channel:'UCayPiGDDH9euWzwkb9tA6ug',
  language:'en',title:'Who Can See Your DNA Test Results?',kind:'final-main',visibility:'public',
  reviewed:true,narrated:true,signedOutPlayback:true,embedAllowed:true,transcript:['fixture'],
  checkedAt:'2026-12-25T18:00:00Z',launchDay:'2026-12-25'};
 assert.equal(reviewedFilm(fixture).id,id);
 for(const overrides of [{id:'aaaaaaaaaaa',watchUrl:'https://www.youtube.com/watch?v=aaaaaaaaaaa'},
 {launchDay:'2026-12-24',checkedAt:'2026-12-24T18:01:00Z'},{checkedAt:'2026-12-25T17:59:59Z'},
 {visibility:'unlisted'},{reviewed:false},{language:'fr'},{embedAllowed:false},{signedOutPlayback:false},
 {transcript:[]},{narrated:false},{kind:'short'}])assert.equal(reviewedFilm({...fixture,...overrides}),null);
});

test('PGx has one verified, private narration per lesson and an asynchronous page',async()=>{
  const {lessons}=await import('../../src/app/learn/pharmacogenomics/course.mjs');
  const read=file=>src('app/learn/'+slug+'/'+file);
  const tracks=JSON.parse(read('narration.json'));
  assert.deepEqual(Object.keys(tracks),sections);
  assert.equal(new Set(Object.values(tracks).map(t=>t.sha256)).size,3);
  sections.forEach((id,index)=>{
    assert.equal(tracks[id].transcript.split('\n')[0].replace(/\.$/,''),lessons[index].title);
    assert.ok(tracks[id].bytes>0);
    assert.match(tracks[id].sha256,/^[a-f0-9]{64}$/);
  });
  assert.match(read('page.jsx'),/async function Page[\s\S]+await memberClient\(\)[\s\S]+if\(!client\) notFound\(\);[\s\S]+await releasedNarration/);
  const route=read('narration/[lesson]/route.js');
  assert.match(route,/if\(!client\) return deny\(\);[\s\S]+learn_lesson_narration/);
  assert.match(route,/private, no-store/);
  assert.match(route,/transcripts\[lesson\]\.sha256/);
  assert.doesNotMatch(read('Journey.jsx')+read('Worksheet.jsx'),/narration\.json|<audio|autoPlay/i);
});
