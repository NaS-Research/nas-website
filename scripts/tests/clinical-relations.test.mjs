import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {relations} from '../../src/lib/clinical-relations/relations.mjs';
import {libraryRelations,lessonWords} from '../../src/lib/clinical-relations/library.mjs';
import {released,publicPath,queueAccess} from '../../src/lib/clinical-relations/publication.mjs';
import {getCondition,conditions} from '../../src/app/institute/conditions-library/catalog.mjs';
import {getClinicalExample,findClinicalExamples} from '../../src/app/institute/clinical-signs/public-study/directory.mjs';
import {publicLearningModules} from '../../src/lib/publicLearningModules.mjs';
import {lessons as pharmacyLessons,teaching as pharmacyTeaching} from '../../src/app/learn/pharmacy-practice/course.mjs';
import {isTerminologyOwner} from '../../src/lib/ownerTerminology.mjs';

const source={kind:'module',id:'example',name:'Lesson'};
const from='module:example';
const target={kind:'sign',id:'test-sign',name:'Test sign',identityAliases:['Alternate title']};
const ref={kind:'sign',id:'test-sign',name:'Test sign',from,evidence:'Fixture'};
const graph=record=>relations({records:[source,...(record?[record]:[])],edges:[ref]});
const read=path=>readFileSync(new URL('../../src/'+path,import.meta.url),'utf8');

test('server access needs both the verified owner and the admin role',()=>{
  const owner={id:'fixture',is_anonymous:false,email_confirmed_at:'2026-01-01'};
  const pin=user=>user.id===owner.id;
  for(const session of [null,{}, {isAdmin:true}, {user:owner,isAdmin:false},
    {user:{...owner,is_anonymous:true},isAdmin:true},{user:{...owner,email_confirmed_at:null},isAdmin:true},
    {user:{...owner,id:'other',user_metadata:{role:'admin'}},isAdmin:true}]) assert.equal(queueAccess(session,pin),false);
  assert.equal(queueAccess({isAdmin:true,user:owner},isTerminologyOwner),false);
  assert.equal(queueAccess({isAdmin:true,user:owner},pin),true);
});
test('request-specific catalog publication, withdrawal and re-publication have no stale edges',()=>{
  for(const [record,status] of [[null,'Missing'],[{...target,placeholder:true},'Placeholder'],
    [{...target,status:'draft'},'Draft'],[{...target,status:'published'},null],
    [{...target,published:false},'Unpublished'],[target,null],[{...target,status:'unpublished'},'Unpublished']]){
    const g=graph(record), link=publicPath('sign','test-sign');
    assert.equal(g.href(from,'sign','test-sign'),status?null:link);
    assert.deepEqual(g.related('sign:test-sign'),[]);
    assert.deepEqual(g.related(from),[]);
    assert.equal(g.related(from,{member:true}).length,status?0:1);
    assert.deepEqual(g.related('sign:test-sign',{member:true}).map(t=>t.href),status?[]:['/institute/example']);
    assert.equal(g.queue()[0]?.status ?? null,status);
  }
});
test('unknown publication states, unsafe IDs and conflicting flags fail closed',()=>{
  for(const flags of [{status:'scheduled'},{visibility:'private'},{status:'archived'},{draft:true},{access:'admin'},
    {published:false,status:'published'},{active:false},{status:'published',publicationStatus:'pending'},
    {status:null},{deleted:true},{unlisted:true},{private:true},{preview:true},{hidden:true}]) {
    assert.equal(released(flags),false);
    assert.deepEqual(graph({...target,...flags}).related(from,{member:true}),[]);
  }
  for(const id of ['a/b','..','foo?x','https://example.org','a#b','a%2fb',''])assert.equal(publicPath('condition',id),null);
  assert.equal(publicPath('term','pain'),null);
  assert.throws(()=>relations({records:[target,target],edges:[]}),/Duplicate/);
  assert.throws(()=>relations({records:[source],edges:[{...ref,evidence:''}]}),/Invalid/);
});
test('a published identity supersedes an old editorial draft and keeps both directions',()=>{
  const pending=[{kind:'sign',id:'urticaria',name:'Hives',status:'draft'},
    {kind:'condition',id:'asthma',name:'Asthma',status:'draft'}];
  const g=libraryRelations(null,pending);
  assert.equal(g.href('condition:viral-infections','sign','hives'),'/institute/clinical-signs?case=urticaria');
  assert.equal(g.href('sign:urticaria','condition','viral-infections'),'/institute/conditions-library/viral-infections');
  assert.equal(g.queue().filter(x=>x.key==='sign:urticaria').length,0);
  const asthma=g.queue().filter(x=>x.key==='condition:asthma');
  assert.equal(asthma.length,1);
  assert.equal(asthma[0].status,'Draft');
  assert.equal(asthma[0].uses.length,2);
});
test('typed aliases, evidence, duplicate uses and ambiguous names',()=>{
  const alias={...ref,id:'alternate-title',name:'Alternate title'};
  const edges=[ref,ref,alias,{...ref,kind:'symptom'}];
  const g=relations({records:[source,target],edges});
  assert.equal(g.related(from,{member:true}).length,1);
  assert.equal(g.queue().length,1);
  assert.equal(g.queue()[0].kind,'symptom');
  const pending=relations({records:[source,{...target,status:'draft'}],edges});
  assert.equal(pending.queue().length,2);
  assert.equal(pending.queue()[0].uses.length,1);
  const conflict=relations({records:[source,target,{...target,id:'other'}],edges:[alias]});
  assert.equal(conflict.queue()[0].status,'Ambiguous');
  assert.equal(conflict.href(from,'sign','alternate-title'),null);
});
test('a private dictionary hit clears the task but never creates a public pointer',()=>{
  const make=dictionary=>relations({records:[source],edges:[{...ref,kind:'term'}],dictionary});
  assert.equal(make(null).queue()[0].status,'Check dictionary');
  assert.equal(make([]).queue()[0].status,'Missing');
  const g=make([{id:'one',term:'Another name',aliases:['Test sign'],audio:'SECRET',definition:'SECRET'}]);
  assert.deepEqual(g.queue(),[]);
  assert.deepEqual(g.related(from,{member:true}),[]);
  assert.equal(g.href(from,'term',ref.id),null);
  assert.doesNotMatch(JSON.stringify(lessonWords(libraryRelations())),/medical-terminology|[?]q=|"entry":|"id":|[Aa]udio/);
});
test('real catalog edges are reciprocal, unique and point to native routes',()=>{
  const g=libraryRelations();
  for(const c of conditions) {
    for(const row of g.related('condition:'+c.slug)){
      assert.equal(getClinicalExample(row.id)?.title,row.name);
      assert.ok(g.related(row.kind+':'+row.id).some(x=>x.id===c.slug));
    }
  }
  for(const example of findClinicalExamples('',{})) {
    for(const item of g.related('sign:'+example.id)) assert.equal(getCondition(item.id)?.name,item.name);
  }
  for(const module of publicLearningModules){
    assert.match(read('app/institute/(learning)/'+module.href.split('/').at(-1)+'/page.jsx'),/app\/learn/);
    const from='module:'+module.href.split('/').at(-1);
    if (g.related(from,{member:true}).length) {
      assert.match(read('app/learn/'+module.href.split('/').at(-1)+'/page.jsx'),/PublishedReferences/,from);
    }
  }
  const rows=g.queue();
  assert.equal(new Set(rows.map(r=>r.key)).size,rows.length);
  assert.equal(rows.find(r=>r.key==='condition:asthma')?.uses.length,2);
  assert.ok(rows.every(item=>item.uses.length && item.uses.every(usage=>usage.href)));
  assert.equal(g.href('condition:autoimmune-thyroid-disease','sign','hives'),'/institute/clinical-signs?case=urticaria');
  assert.equal(g.href('sign:horizontal-jerk-nystagmus','condition','BPPV'),'/institute/conditions-library/benign-paroxysmal-positional-vertigo');
  assert.equal(g.href('condition:heart-failure','sign','dyspnea'),null);
  assert.equal(g.href('condition:heart-failure','sign','nystagmus'),null);
});
test('no placeholder cards, unprotected queue fetches or raw term records crossing the client boundary',()=>{
  assert.doesNotMatch(read('app/institute/conditions-library/ConditionsDirectory.jsx'),/thermal burn/i);
  assert.doesNotMatch(read('app/institute/clinical-signs/public-study/DirectoryMarkup.jsx'),/withdrawal reflex/i);
  assert.doesNotMatch(read('app/learn/withdrawal-reflex/lesson.js'),/entries\.json|[?]q=|t\.entry/);
  assert.match(read('app/account/admin/clinical-entries/page.jsx'),/if\(!await queueSession\(\)\)notFound/);
  assert.match(read('app/api/admin/clinical-entries/route.js'),/private, no-store/);
  assert.match(read('app/api/admin/clinical-entries/route.js'),/if \(!result\).*404/);
  assert.match(read('lib/clinical-relations/server.js'),/import 'server-only'/);
});

test('Practice of Pharmacy gates the worksheet and uses authored release resources',()=>{
  const route=read('app/learn/pharmacy-practice/page.jsx');
  assert.match(route,/const client=await memberClient\(\);\s*if\(!client\) notFound\(\);\s*return <Worksheet transcripts=\{await releasedNarration\(client\)\}/);
  const resources=pharmacyLessons.flatMap(row=>row.resources??[]);
  assert.deepEqual(resources.map(([,href])=>href),[
    '/institute/drug-library/acetaminophen','/institute/albuterol','/institute/drug-library/acetaminophen',
  ]);
  assert.ok(pharmacyLessons.every(row=>row.sources?.length));
  assert.ok(pharmacyTeaching.pickup.after[0][1][0].includes('Acetaminophen'));
});
