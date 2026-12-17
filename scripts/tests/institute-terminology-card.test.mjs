import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import vm from 'node:vm';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {transformSync} from 'next/dist/build/swc/index.js';
import {isTerminologyOwner} from '../../src/lib/ownerTerminology.mjs';

const nativeRequire=createRequire(import.meta.url);
const workspaceFile=new URL('../../src/components/member/MemberHome.jsx',import.meta.url);
const accountFile=new URL('../../src/app/account/page.jsx',import.meta.url);
const workspaceSource=readFileSync(workspaceFile,'utf8');
const accountSource=readFileSync(accountFile,'utf8');
const compile=source=>transformSync(source,{
  jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},
  module:{type:'commonjs'},
}).code;

function fixture(source,mocks) {
  const exports={};
  vm.runInNewContext(compile(source),{exports,require(name) {
    if(Object.hasOwn(mocks,name))return mocks[name];
    if(name.endsWith('.css'))return {};
    return nativeRequire(name);
  }});
  return exports;
}
const link=({children,href,className})=>React.createElement('a',{href,className},children);
const empty=()=>null;
const {default:MemberHome,InstituteGuestHome}=fixture(workspaceSource,{
  'next/link':link,'next/image':empty,'./useWorkspaceRail':()=>({}),
  './MemberProvider':{useMember:()=>({status:'ready',items:[]})},
  '@/components/nicole/NicoleProvider':{NicoleEntry:empty},
  '@/components/research/ArtworkFilm':empty,
  '@/data/publicationArtwork':{publicationArtwork:{}},
  '@/lib/member/presentation.mjs':{workspaceLists:()=>({saved:[]})},
  '@/lib/member/research-highlights.mjs':{nextResearchHighlights:()=>[]},
  './WorkspaceAccount':empty,'./InstituteAccessCard':empty,'./SavedLearning':empty,
  './InstituteModulesPreview':empty,
  '@/lib/auth/guest-drug-library.mjs':{drugLibraryPath:'/learn/pharmacy/drugs',guestDrugLibraryPath:'/institute/drug-library'},
});
const watchSection=React.createElement('section',{id:'test-watch-fixture'},'Watch');
const render=(Component,properties={})=>renderToStaticMarkup(React.createElement(Component,{watchSection,...properties}));
const path='/institute/medical-terminology';

test('Institute owner gets an accessible Medical Terminology entry immediately after the drug cards',()=>{
  const html=render(MemberHome,{showMedicalTerminology:true});
  const drugs=html.indexOf('Featured drug profiles');
  const terms=html.indexOf('href="'+path+'"');
  const watch=html.indexOf('test-watch-fixture');
  assert.ok(drugs>=0 && drugs<terms && terms<watch);
  assert.match(html,/aria-labelledby="workspace-terminology-heading"/);
  assert.match(html,/<h2 id="workspace-terminology-heading">Medical Terminology<\/h2>/);
  assert.match(html,/Open dictionary/);
  assert.match(html,/cholestasis/);
  assert.match(html,/<dt>chole<\/dt><dd>bile<\/dd>/);
  assert.match(html,/<dt>stasis<\/dt><dd>stoppage<\/dd>/);
});
test('guests and ordinary members get no new card or private link',()=>{
  for(const html of [render(InstituteGuestHome,{reading:[]}),render(MemberHome),render(MemberHome,{showMedicalTerminology:false})]) {
    assert.ok(html.includes('Featured drug profiles'));
    assert.ok(html.includes('test-watch-fixture'));
    assert.ok(!html.includes('workspace-terminology'));
    assert.ok(!html.includes(path));
  }
});
test('the account uses only the confirmed server user for the new visibility flag',()=>{
  assert.match(accountSource,/const \{user\}=await adminSession\(\);\s*if\(!user\)redirect\('\/login'\)/);
  assert.match(accountSource,/showMedicalTerminology=\{isTerminologyOwner\(user\)\}/);
  assert.ok(!isTerminologyOwner({id:'not-the-owner',is_anonymous:false,email_confirmed_at:'2026-12-16',app_metadata:{role:'admin'}}));
});
