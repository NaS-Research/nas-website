import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import vm from 'node:vm';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {transformSync} from 'next/dist/build/swc/index.js';
import * as instituteAccess from '../../src/lib/auth/institute-access.mjs';
import {isTerminologyOwner} from '../../src/lib/ownerTerminology.mjs';
import * as clinical from '../../src/lib/member/clinical-previews.mjs';
import * as directory from '../../src/app/institute/clinical-signs/public-study/directory.mjs';
import {terminologyVisit} from '../../src/lib/terminologyVisit.mjs';
import * as preview from '../../src/lib/featured-terminology.mjs';

const nativeRequire=createRequire(import.meta.url);
const workspaceFile=new URL('../../src/components/member/MemberHome.jsx',import.meta.url);
const instituteFile=new URL('../../src/app/institute/page.jsx',import.meta.url);
const workspaceSource=readFileSync(workspaceFile,'utf8');
const instituteSource=readFileSync(instituteFile,'utf8');
const compile=source=>transformSync(source,{
  jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},
  module:{type:'commonjs'},
}).code;

function fixture(source,mocks) {
  const exports={};
  vm.runInNewContext(compile(source),{exports,Response,require(name) {
    if(Object.hasOwn(mocks,name))return mocks[name];
    if(name.endsWith('.css'))return {};
    return nativeRequire(name);
  }});
  return exports;
}
const link=({children,href,className})=>React.createElement('a',{href,className},children);
const empty=()=>null;
const featureFile = new URL('../../src/components/member/WorkspaceMedicalTerminology.jsx',import.meta.url);
const {default:featuredComponent}=fixture(readFileSync(featureFile,'utf8'),{
  'next/link':link,'@/lib/featured-terminology.mjs':preview,
});
const signsFile=new URL('../../src/components/member/WorkspaceClinicalSigns.jsx',import.meta.url);
const signsFixtures={
  'next/link':link,'next/image':empty,'@/lib/member/clinical-previews.mjs':clinical,
  '@/app/institute/clinical-signs/Eyes':empty,
  '@/app/institute/clinical-signs/public-study/motion.mjs':{},
  '@/app/institute/clinical-signs/public-study/directory.mjs':directory,
};
const {default:signsComponent}=fixture(readFileSync(signsFile,'utf8'),signsFixtures);
const heroFile=new URL('../../src/components/member/InstituteHero.jsx',import.meta.url);
const {default:InstituteHero}=fixture(readFileSync(heroFile,'utf8'),{
  'next/link':link,'next/image':empty,'@/lib/auth/institute-access.mjs':instituteAccess,
});
const {default:MemberHome,InstituteGuestHome}=fixture(workspaceSource,{
  'next/link':link,'next/image':empty,'./useWorkspaceRail':()=>({}),
  './MemberProvider':{useMember:()=>({status:'ready',items:[],authenticated:true,footerPath:'/institute',footerPreviewLinks:[{href:'/institute/medical-terminology'}]})},
  './WorkspaceMedicalTerminology':featuredComponent,
  './WorkspaceClinicalSigns':signsComponent,
  '@/components/nicole/NicoleProvider':{NicoleEntry:empty},
  '@/components/research/ArtworkFilm':empty,
  '@/data/publicationArtwork':{publicationArtwork:{}},
  '@/lib/member/presentation.mjs':{workspaceLists:()=>({saved:[]})},
  '@/lib/member/research-highlights.mjs':{nextResearchHighlights:()=>[]},
  './WorkspaceAccount':empty,'./InstituteHero':InstituteHero,'./SavedLearning':empty,
  './InstituteModulesPreview':empty,
  '@/lib/auth/guest-drug-library.mjs':{drugLibraryPath:'/institute/drug-library',guestDrugLibraryPath:'/institute/drug-library'},
});
const watchSection=React.createElement('section',{id:'test-watch-fixture'},'Watch');
const conditionsIndex=React.createElement('section',{id:'test-conditions-fixture'},'Conditions Library');
const render=(Component,properties={})=>renderToStaticMarkup(React.createElement(Component,{conditionsIndex,watchSection,...properties}));
const path='/institute/medical-terminology/glossary';

test('Institute owner gets an accessible Medical Terminology entry in Clinical Features',()=>{
  const html=render(MemberHome,{showMedicalTerminology:true});
  const drugs=html.indexOf('Featured drug profiles');
  const terms=html.indexOf('href="'+path+'"');
  const signs=html.indexOf('workspace-signs-heading');
  assert.ok(terms>=0 && terms<signs && signs<drugs);
  assert.match(html,/aria-labelledby="workspace-terminology-heading"/);
  assert.match(html,/<h2 id="workspace-terminology-heading">Medical Terminology<\/h2>/);
  assert.match(html,/Open glossary/);
  assert.match(html,/<figure class="workspace-terminology__sample" aria-hidden="true" data-loading="true">/);
  assert.match(html,/workspace-terminology__skeleton--word/);
  assert.doesNotMatch(html,/A word, decoded|Dictionary preview|The preview loads|cholestasis/);
});
test('Clinical Signs opens the full directory without a separate playback control for guests, members and owners',()=>{
  for(const html of [render(InstituteGuestHome,{reading:[]}),render(MemberHome),render(MemberHome,{showMedicalTerminology:true})]) {
    const signs=html.indexOf('href="/institute/clinical-signs"');
    const drugs=html.indexOf('href="/institute/drug-library"');
    const conditions=html.indexOf('test-conditions-fixture');
    const watch=html.indexOf('test-watch-fixture');
    assert.ok(signs>=0 && signs<drugs && drugs<conditions && conditions<watch);
    assert.equal(html.split('Explore Clinical Signs').length,2);
    const teaser=html.slice(html.indexOf('aria-labelledby="workspace-signs-heading"'),html.indexOf('</section>',signs));
    assert.match(teaser,/Explore Clinical Signs/);
    assert.doesNotMatch(teaser,/<button|role="button"|tabindex=/i);
    assert.doesNotMatch(html,/href="\/institute\/clinical-signs\?case=/);
  }
});
test('each selected sign links its artwork separately from the unfiltered catalog action',()=>{
  for(const sign of clinical.signPreviews()){
    // Simulate the selection made on mount. The initial render has no selected sign.
    const {default:Card}=fixture(readFileSync(signsFile,'utf8'),{
      ...signsFixtures,
      react:{...React,useState:initial=>React.useState(initial===null ? sign : initial)},
      'next/link':({href,children,'aria-label':label})=>React.createElement('a',{href,'aria-label':label},children),
    });
    const html=render(Card);
    const links=[...html.matchAll(/<a [^>]*>.*?<\/a>/gs)].map(m=>m[0]);
    assert.equal(links.length,2);
    assert.ok(links.includes('<a href="'+directory.directoryPath+'">Explore Clinical Signs</a>'));
    const artwork=links.find(a=>a.includes('href="'+directory.directoryHref({},sign.id)+'"'));
    assert.ok(artwork?.includes('aria-label="View '+sign.title+' in Clinical Signs"'));
    assert.doesNotMatch(artwork.slice(3),/<a |<button|<h2|<p>|tabindex=/i);
  }
});
test('guests and ordinary members get no terminology card or private link',()=>{
  for(const html of [render(InstituteGuestHome,{reading:[]}),render(MemberHome),render(MemberHome,{showMedicalTerminology:false})]) {
    assert.ok(html.includes('Featured drug profiles'));
    assert.ok(html.includes('test-watch-fixture'));
    assert.ok(!html.includes('workspace-terminology'));
    assert.ok(!html.includes(path));
  }
});
test('Institute uses only the confirmed server user for the owner feature',()=>{
  assert.match(instituteSource,/const session = await instituteMemberSession\(\)/);
  assert.match(instituteSource,/if \(session\) \{\s*const \{client,user\} = session;/);
  assert.match(instituteSource,/showMedicalTerminology=\{isTerminologyOwner\(user\)\}/);
  assert.ok(!isTerminologyOwner({id:'not-the-owner',is_anonymous:false,email_confirmed_at:'2026-12-16',app_metadata:{role:'admin'}}));
});
test('featured previews send only safe, bounded fields, with every real selectable row available',()=>{
 const shelf=[
  {id:'cholestasis',term:'cholestasis',privateId:'private-id',definition:'Reduced or blocked bile flow.',parts:[['chole','root','bile'],['stasis','root','stoppage']],audio:'https://private.invalid/audio.mp3',system:'Internal value',quiz:{hidden:true}},
  {id:'paresthesia',term:'Paresthesia',definition:'x'.repeat(350),parts:[],provider:{key:'secret'}},
  {id:'long-term',term:' Long term \u202e test ',definition:'Definition text https://private.invalid/audio.mp3',parts:[null,['',null,'no'],['valid','Root','plain meaning']],diagnosticData:'secret'},
 ];
 const features=preview.selectFeaturedTerminology(shelf);
 assert.equal(features.length,3);
 assert.deepEqual(features[0],{id:'cholestasis',title:'cholestasis',definition:'Reduced or blocked bile flow.',roots:[{label:'chole',meaning:'bile'},{label:'stasis',meaning:'stoppage'}]});
 assert.deepEqual(features[1].roots,[]);
 assert.ok(features[1].definition.endsWith('…'));
 assert.ok(features[1].definition.length<=136);
 assert.equal(features[2].title,'Long term test');
 assert.equal(features[2].definition,'Definition text');
 assert.ok(!/private|secret|quiz|system|audio|provider|diagnosticData/.test(JSON.stringify(features)));
 assert.deepEqual(preview.selectFeaturedTerminology(null),[]);
});
test('every card resolves to its exact entry even when display titles truncate identically',()=>{
 const terms=['one','two','three'].map(id=>({id,term:'Long word '.repeat(12)+id}));
 const cards=preview.selectFeaturedTerminology(terms);
 assert.equal(cards.length,3);
 assert.equal(cards[0].title,cards[1].title);
 for(const card of cards) {
  const visit=terminologyVisit(terms,{term:card.id},()=>assert.fail('must not select at random'));
  assert.equal(visit.selected,card.id);
 }
 assert.deepEqual(preview.selectFeaturedTerminology([{term:'No key'},{term:'Bad key',id:'?q=test'}]),[]);
});
test('the first card can be any term in the dictionary',()=>{
 const terms=['Fatigue','Edema','cholestasis','Dysphagia','Glossitis'].map(title=>({title}));
 const possibleFirstTerms=new Set();
 for(let draw=0;draw<terms.length;draw++){
  let position=terms.length-1;
  const {current}=preview.startFeaturedRotation(terms,()=>position--===draw ? 0 : .999);
  possibleFirstTerms.add(current);
 }
 assert.equal(possibleFirstTerms.size,terms.length);
 assert.deepEqual(preview.startFeaturedRotation([]),{current:null,remaining:[]});
});
test('rotation uses every selected term once and avoids a repeat at cycle boundaries',()=>{
 const terms=['Fatigue','Edema','cholestasis','Dysphagia','Glossitis'].map(title=>({title}));
 let rotation=preview.startFeaturedRotation(terms,()=>.25);
 for(let cycle=0;cycle<8;cycle++){
  const seen=new Set();
  for(let i=0;i<terms.length;i++){
   seen.add(rotation.current);
   const advanced=preview.advanceFeaturedRotation(rotation,terms.length,()=>.4);
   assert.notEqual(advanced.current,rotation.current);
   rotation=advanced;
  }
  assert.equal(seen.size,terms.length);
 }
 assert.equal(preview.startFeaturedRotation([{title:'another'}]).current,0);
 assert.deepEqual(preview.advanceFeaturedRotation({current:null,remaining:[]},0),{current:null,remaining:[]});
 assert.equal(preview.FEATURED_TERM_INTERVAL,6000);
});
test('featured API requires the confirmed owner, uses only public glossary text and fails closed',async()=>{
 let available=true, calls=0, payload=null;
 const authClient=async()=>({auth:{getUser:async()=>{calls++;return {data:{user:payload}}}}});
 const {GET}=fixture(readFileSync(new URL('../../src/app/api/member/terminology-featured/route.js',import.meta.url),'utf8'),{
  '@/lib/auth/config.mjs':{authReady:()=>available},
  '@/lib/auth/server':{authClient},
  '@/lib/ownerTerminology.mjs':{isTerminologyOwner:user=>Boolean(user?.owner)},
  '@/lib/public-glossary.mjs':{publishedGlossary:[{id:'item',term:'Item',definition:'Fixture',parts:[]}]},
  '@/lib/featured-terminology.mjs':preview,
 });
 for (const condition of ['not-configured','nonowner','expired','owner']) {
  available=condition!=='not-configured';
  payload=condition==='owner'?{owner:true,private:'test-secret'}:condition==='nonowner'?{member:true}:null;
  const response=await GET();
  const body=await response.json();
  for(const header of ['Cache-Control','CDN-Cache-Control','Netlify-CDN-Cache-Control']) assert.match(response.headers.get(header),/no-store/);
  assert.equal(response.headers.get('Vary'),'Cookie');
  assert.equal(response.status,condition==='owner'?200:404);
  assert.deepEqual(body,condition==='owner'?{terms:[{id:'item',title:'Item',definition:'Fixture',roots:[]}]}:{error:'Not found'});
 }
 assert.equal(calls,3);
});

test('Only guests see the Institute invitation, brain link and account return paths',()=>{
  const guest=render(InstituteGuestHome,{reading:[]});
  assert.match(guest,/id="institute-hero-title"/);
  assert.match(guest,/href="\/login[?]mode=signup&amp;next=%2Finstitute"/);
  assert.match(guest,/href="\/login[?]next=%2Finstitute"/);
  assert.match(guest,/href="\/institute\/3d-studio[?]model=brain"/);
  assert.match(guest,/href="\/research\/cortex\/visuals\/brain-attribution-v2.txt"/);
  for (const showMedicalTerminology of [false,true]) {
    assert.doesNotMatch(render(MemberHome,{showMedicalTerminology}),/institute-hero-title|Create an account/);
  }
});
