import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {transformSync} from 'next/dist/build/swc/index.js';

const native=createRequire(import.meta.url);
const source=path=>readFileSync(new URL('../../src/'+path,import.meta.url),'utf8');
const code=transformSync(source('components/Navbar.jsx'),{
  jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},
  module:{type:'commonjs'},
}).code;
const empty=()=>null;
const link=({children,href})=>React.createElement('a',{href},children);
function menuFor(member) {
  const exports={};
  const mocks={
    'next/image':empty,'next/link':link,'next/navigation':{usePathname:()=>'/institute'},
    './navigation.css':{},'./search/SiteSearch':empty,
    './member/WorkspaceAccount':{AccountDisclosure:empty,WorkspaceAccountSlot:empty},
    '@/app/login/actions':{signOut:empty},'./member/MemberProvider':{useMember:()=>member},
  };
  vm.runInNewContext(code,{exports,require:id=>Object.hasOwn(mocks,id)?mocks[id]:native(id)});
  return renderToStaticMarkup(React.createElement(exports.default,{authEnabled:true}));
}

test('Institute header keeps the correct account controls for each audience',()=>{
  const guest=menuFor({status:'guest',authenticated:false});
  assert.match(guest,/href="\/login"/);
  assert.doesNotMatch(guest,/href="\/account\/admin"/);
  const member=menuFor({status:'ready',authenticated:true,role:'member'});
  assert.match(member,/nas-navbar--signed-in/);
  assert.doesNotMatch(member,/href="\/login"|href="\/account\/admin"/);
  assert.match(menuFor({status:'ready',authenticated:true,role:'admin'}),/href="\/account\/admin"/);
});

test('The login page ends with the form and keeps registration and recovery in the form',()=>{
  const page=source('app/login/page.jsx'), form=source('app/login/AuthForm.jsx');
  assert.doesNotMatch(page,/Explore the workspace|Explore NaS research|auth-text-link|auth-back/);
  assert.match(page,/<AuthForm [^>]+\/>\s*<\/section>/);
  assert.match(form,/Forgot password\?/);
  assert.match(form,/Create an account/);
  assert.match(form,/action=\{socialSignIn\}/);
});
