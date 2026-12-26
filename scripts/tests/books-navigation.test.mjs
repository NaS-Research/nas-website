import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {transformSync} from 'next/dist/build/swc/index.js';
import {publishedGlossary} from '../../src/lib/public-glossary.mjs';
import {glossaryMatches} from '../../src/app/institute/medical-terminology/glossary/search.mjs';
import {terminologyWork} from '../../src/lib/admin/library-work.mjs';
const load=createRequire(import.meta.url);
const link=({children,href})=>React.createElement('a',{href},children);
const publicPath='/institute/medical-terminology/glossary';
function fixture(file,mocks) {
 const exports={};
 const source=readFileSync(new URL('../../src/'+file,import.meta.url),'utf8');
 const code=transformSync(source,{jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}}).code;
 vm.runInNewContext(code,{exports,URLSearchParams,require(id) {
   if (id==='next/link')return link;
   if (id.endsWith('.css'))return {};
   if (Object.hasOwn(mocks,id))return mocks[id];
   return load(id);
 }});
 return exports.default;
}
test('footer has only the public glossary for guest, member and owner, including old session metadata',()=>{
 for(const member of [null,{authenticated:true},{authenticated:true,role:'admin',footerPath:'/institute',footerPreviewLinks:[{label:'Medical Terminology',href:'/institute/medical-terminology'}]}]){
  const Footer=fixture('components/Footer.jsx',{'@/components/member/MemberProvider':{useMember:()=>member},'next/navigation':{usePathname:()=>'/institute'},'@/data/researchTaxonomy.mjs':{researchTypeGroups:{}},'@/lib/pageScroll.mjs':{}});
  const html=renderToStaticMarkup(React.createElement(Footer));
  assert.equal(html.split('Medical Terminology').length,2);
  assert.ok(html.includes('href="'+publicPath+'"'));
  assert.doesNotMatch(html,/Owner preview|medical-terminology"|account\/admin|medical-terminology\/audio/);
 }
});
test('public definitions are unique, complete and searchable by exact name',()=>{
 assert.ok(publishedGlossary.length>0);
 assert.equal(new Set(publishedGlossary.map(t=>t.id)).size,publishedGlossary.length);
 for(const term of publishedGlossary) {
   assert.deepEqual(glossaryMatches(publishedGlossary,term.term),[term]);
   assert.ok(term.definition.trim());
   assert.equal(term.audioUrl,undefined);
 }
});
test('owner bookmark and administrative review deny non-owners before lookup and retain direct selection',async()=>{
 let session=null,reads=0;
 const mocks={
  'next/navigation':{redirect:href=>{throw Error(href)},notFound:()=>{throw Error('404')}},
  '@/lib/clinical-relations/server':{queueSession:async()=>session},
  '@/lib/ownerTerminology.server':{loadOwnerTerminology:async f=>{reads++;assert.equal(await f(),session.client);return {terms:[{id:'test',term:'Test'}]}}},
  '@/lib/terminologyVisit.mjs':{terminologyVisit:()=>({key:'test',selected:'test'})},
  '@/components/Footer':()=>null,
  '@/app/institute/medical-terminology/TerminologyExplorer':({initialSelection})=>initialSelection,
 };
 const bookmark=fixture('app/institute/medical-terminology/page.jsx',mocks);
 const editor=fixture('app/account/admin/medical-terminology/page.jsx',mocks);
 for(const page of [bookmark,editor]) await assert.rejects(page({}),/404/);
 assert.equal(reads,0);
 session={client:{}};
 await assert.rejects(bookmark({searchParams:{term:'A & B',redirect:'//other'}}),e=>e.message==='/account/admin/medical-terminology?term=A+%26+B');
 const html=renderToStaticMarkup(await editor({searchParams:{term:'test'}}));
 assert.match(html,/account\/admin#library/);assert.match(html,/test/);assert.equal(reads,1);
});
test('a complete private term is not pending by default, explicit verification and missing fields share one action',()=>{
 const term={term:'Example',id:'example',definition:'Definition',source:'Verified source',pronunciation:'sound',spoken:true};
 const [row]=terminologyWork([{...term,spoken:false,needsReview:true}]);
 assert.equal(row.href,'/account/admin/medical-terminology?term=example');
 assert.equal(row.status,'Verification needed');assert.match(row.detail,/audio/);
 assert.equal(terminologyWork([term]).length,0);
});
