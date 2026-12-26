import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync, mkdirSync, readFileSync, writeFileSync, symlinkSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, dirname, resolve} from 'node:path';
import {createHash} from 'node:crypto';
import sharp from 'sharp';

const id='test-fish', lib='src/lib/anatomy-studio/', cli='scripts/studio-release.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
async function pair(version) {
  const data=Buffer.from(JSON.stringify({asset:{version:'2.0',generator:version},scenes:[{nodes:[0]}],
    nodes:[{mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0}}]}],
    accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[0,0,0],max:[1,1,0]}],
    bufferViews:[{buffer:0,byteLength:36}],buffers:[{byteLength:36}]}));
  const size=(data.length+3)&~3;
  const glb=Buffer.alloc(20+size+8+36);
  glb.write('glTF');glb.writeUInt32LE(2,4);glb.writeUInt32LE(glb.length,8);
  glb.writeUInt32LE(size,12);glb.write('JSON',16);glb.fill(32,20,20+size);data.copy(glb,20);
  glb.writeUInt32LE(36,20+size);glb.write('BIN',24+size);
  glb.writeFloatLE(1,28+size+12);glb.writeFloatLE(1,28+size+28);
  const poster=await sharp({create:{width:8,height:8,channels:3,background:version}}).webp().toBuffer();
  const sha=hash(glb),posterSHA=hash(poster);
  const registry={id,sourceSHA256:sha,bytes:glb.length,
    deliveryURL:'/studio/anatomy/nas/'+id+'-'+sha.slice(0,16)+'.glb',
    posterPath:'/studio/anatomy/library-thumbnails/'+id+'-'+posterSHA.slice(0,16)+'.webp'};
  const key='models/'+id+'/'+sha+'/web.glb';
  const handoff={registry,webFilesOnly:{
    glb:{path:'new.glb',contentType:'model/gltf-binary',bytes:glb.length,sha256:sha,proposedObjectKey:key},
    poster:{path:'new.webp',contentType:'image/webp',bytes:poster.length,sha256:posterSHA}}};
  return {glb,poster,sha,registry,key,handoff};
}

test('offline Studio lifecycle in a disposable Git repository', async t=>{
  const root=mkdtempSync(join(tmpdir(),'studio-fixture-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const cwd=join(root,'site');
  const put=(file,data)=>{mkdirSync(dirname(join(cwd,file)),{recursive:true});writeFileSync(join(cwd,file),data);};
  const exec=(cmd,args)=>execFileSync(cmd,args,{cwd,encoding:'utf8',stdio:'pipe'});
  const git=(...args)=>exec('git',args).trim();
  const commit=()=>git('-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','-qm','Fixture','--allow-empty');
  const run=(op,...args)=>JSON.parse(exec(process.execPath,[cli,op,id,...args]));
  const stage=(op,...args)=>{
    const plan=run(op,...args);
    assert.equal(git('status','--porcelain'),'');
    const result=run(op,...args,'--stage',plan.plan);
    assert.equal(result.staged,true);
    assert.deepEqual(git('diff','--cached','--name-only').split('\n').sort(),Object.keys(result.files).sort());
    commit();return result;
  };
  const first=await pair('red'),next=await pair('green');
  const a=first.registry;
  put('public'+a.deliveryURL,first.glb);put('public'+a.posterPath,first.poster);
  put('../new.glb',next.glb);put('../new.webp',next.poster);put('../handoff.json',JSON.stringify(next.handoff));
  put('.gitignore','node_modules\n');symlinkSync(resolve('node_modules'),join(cwd,'node_modules'),'dir');
  for(const path of [cli,'src/app/institute/3d-studio/page.jsx','src/lib/pageMetadata.mjs',
      ...['public-model-discovery','hand-forearm-views','library-taxonomy','model-cdn','active-comet-delivery',
      'atorvastatin-tablet-delivery','studio-library-thumbnails'].map(name=>lib+name+'.mjs')]) put(path,readFileSync(path));
  put(lib+'public-registry.mjs',"const ASTRONOMY_SPIN={};export const PUBLIC_STUDIO_MODELS = ["+
    JSON.stringify({id,label:'Fish',deliveryURL:a.deliveryURL,thumbnailURL:a.posterPath,sourceSHA256:first.sha,
      byteBudget:a.bytes,bytes:a.bytes,deliveryScope:'nas-public-website',publicationApproved:true,deliveryApproved:true,
      rights:{publicWebsiteUseAuthorized:true}})+",{id:'other',label:'Keep'}].map(asset=>ASTRONOMY_SPIN[asset.id]?null:asset);\n");
  put(lib+'model-information-records.mjs','export default [["test-fish",{}],["other",{}]];\n');
  const prepend=(file,anchor,value)=>put(file,readFileSync(join(cwd,file),'utf8').replace(anchor,anchor+value));
  prepend(lib+'model-cdn.mjs','const entries = [',JSON.stringify({id,sha:first.sha,bytes:a.bytes,key:first.key,path:a.deliveryURL})+',\n');
  prepend(lib+'studio-library-thumbnails.mjs','export const STUDIO_LIBRARY_THUMBNAILS = Object.freeze({',
    JSON.stringify(id)+':'+JSON.stringify(a.posterPath)+',\n');
  git('init','-q');git('add','.');commit();
  const baseline=git('rev-parse','HEAD');
  const inspect=()=>JSON.parse(exec(process.execPath,['--input-type=module','-e',[
    "import {PUBLIC_STUDIO_MODELS as rows} from './src/lib/anatomy-studio/public-registry.mjs'",
    "import {publicStudioSearchRecords as search} from './src/lib/anatomy-studio/public-model-discovery.mjs'",
    "import {STUDIO_LIBRARY_THUMBNAILS as thumbs} from './src/lib/anatomy-studio/studio-library-thumbnails.mjs'",
    "import {approvedCdnEntry} from './src/lib/anatomy-studio/model-cdn.mjs'",
    "const a=rows.find(x=>x.id==='test-fish'), url=new URL('https://nasresearch.bio')",
    "console.log(JSON.stringify({rows,search,poster:thumbs['test-fish'],cdn:a&&approvedCdnEntry(a,new URL(a.deliveryURL,url),url)}))"
  ].join(';\n')]));
  const original=inspect(),args=['--handoff','../handoff.json'];
  const oldPlan=run('replace',...args);
  await t.test('reject drift and mismatched pair before staging',()=>{
    commit();
    assert.throws(()=>run('replace',...args,'--stage',oldPlan.plan),/Stale plan/);
    put('../new.webp',first.poster);
    assert.throws(()=>run('replace',...args),/reviewed hashes|size mismatch/);
    put('../new.webp',next.poster);
    put('../new.glb',first.glb);
    assert.throws(()=>run('replace',...args),/reviewed hashes/);
    put('../new.glb',next.glb);
    assert.equal(git('status','--porcelain'),'');
  });
  await t.test('only self-contained, decodable Meshopt fallback buffers can be released',()=>{
    const file=readFileSync('public/studio/anatomy/nas/pancreatic-acinus-and-duct-ca4d8a4cc6635953.glb');
    const end=20+file.readUInt32LE(12);
    const ext='EXT_meshopt_compression';
    function plan(edit) {
      const doc=JSON.parse(file.toString('utf8',20,end));
      const binary=Buffer.from(file.subarray(end));
      edit(doc,doc.bufferViews.find(v=>v.buffer===1).extensions[ext],binary);
      const payload=Buffer.from(JSON.stringify(doc));
      const padded=Buffer.alloc((payload.length+3)&~3,32);
      payload.copy(padded);
      const glb=Buffer.concat([file.subarray(0,20),padded,binary]);
      glb.writeUInt32LE(glb.length,8);glb.writeUInt32LE(padded.length,12);
      const handoff=structuredClone(next.handoff),sha=hash(glb);
      Object.assign(handoff.registry,{sourceSHA256:sha,bytes:glb.length,deliveryURL:'/studio/anatomy/nas/'+id+'-'+sha.slice(0,16)+'.glb'});
      Object.assign(handoff.webFilesOnly.glb,{sha256:sha,bytes:glb.length,proposedObjectKey:'models/'+id+'/'+sha+'/web.glb'});
      put('../new.glb',glb);put('../handoff.json',JSON.stringify(handoff));
      return run('replace',...args);
    }
    assert.equal(plan(()=>{}).staged,false);
    assert.throws(()=>plan(d=>d.buffers[1].uri='outside.bin'),/self-contained/);
    assert.throws(()=>plan(d=>delete d.buffers[1].extensions),/fallback buffer/);
    assert.throws(()=>plan(d=>d.buffers.push({byteLength:1})),/self-contained/);
    assert.throws(()=>plan((d,x)=>x.buffer=1),/Meshopt view/);
    assert.throws(()=>plan((d,x)=>x.byteOffset=d.buffers[0].byteLength),/Meshopt view/);
    assert.throws(()=>plan((d,x,b)=>b[8+x.byteOffset]=0),/Malformed|decode|buffer/i);
    put('../new.glb',next.glb);put('../handoff.json',JSON.stringify(next.handoff));
    assert.equal(git('status','--porcelain'),'');
  });
  let replacement;
  await t.test('replace once with stable URL, no unrelated row changes or overwrites',()=>{
    replacement=stage('replace',...args);
    const now=inspect();
    assert.deepEqual(now.rows[1],original.rows[1]);
    assert.deepEqual(now.search,original.search);
    assert.equal(now.cdn.key,next.key);
    assert.equal(now.rows[0].sourceSHA256,next.sha);
    assert.equal(now.poster,next.registry.posterPath);
    assert.equal(now.rows[0].thumbnailURL,now.poster);
    assert.throws(()=>run('replace',...args),/fresh pair/);
    assert.throws(()=>run('rollback','--tested','0'.repeat(64)),/previous tested/);
    assert.equal(hash(readFileSync(join(cwd,'public'+a.deliveryURL))),first.sha);
  });
  await t.test('unpublish and restore exactly one listing',()=>{
    const visible=inspect();
    stage('unpublish');
    assert.deepEqual(inspect().rows,[original.rows[1]]);
    assert.equal(inspect().search.length,0);
    assert.match(readFileSync(join(cwd,'src/app/institute/3d-studio/page.jsx'),'utf8'),/This model is unavailable/);
    assert.throws(()=>run('unpublish'),/one existing/);
    stage('restore');
    assert.deepEqual(inspect(),visible);
  });
  await t.test('rollback restores both URLs and leaves historical bytes available',()=>{
    stage('rollback','--tested',replacement.pairId);
    assert.deepEqual(inspect(),original);
    assert.equal(git('diff',baseline,'HEAD','--','src'),'');
    assert.equal(hash(readFileSync(join(cwd,'public'+next.registry.deliveryURL))),next.sha);
  });
  await t.test('a preexisting different file at a proposed path cannot be replaced',async()=>{
    const conflict=await pair('blue');
    put('public'+conflict.registry.posterPath,first.poster);
    git('add','.');commit();
    put('../handoff.json',JSON.stringify(conflict.handoff));put('../new.glb',conflict.glb);put('../new.webp',conflict.poster);
    assert.throws(()=>run('replace',...args),/Refusing to overwrite/);
    assert.equal(git('status','--porcelain'),'');
  });
});
