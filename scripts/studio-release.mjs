#!/usr/bin/env node
// Local release authoring only. No AWS writes, deployments or mutations by default.
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync, existsSync, lstatSync, realpathSync, mkdtempSync, rmSync} from 'node:fs';
import {resolve, dirname, join} from 'node:path';
import {tmpdir} from 'node:os';
import {parseArgs} from 'node:util';
import sharp from 'sharp';

const lib = 'src/lib/anatomy-studio/';
const page = 'src/app/institute/3d-studio/page.jsx';
const base = new URL('https://nasresearch.bio');
const cdn = 'https://d2jscton1nmbq9.cloudfront.net/';
const sha = data => createHash('sha256').update(data).digest('hex');
const json = x => JSON.stringify(x, null, 2) + '\n';
const check = (ok, why) => { if (!ok) throw Error(why); };
const fullHash = /^[0-9a-f]{64}$/;
const git = (args, options={}) => execFileSync('git', args, {
  maxBuffer: 512*1024*1024, ...options,
});
const text = file => readFileSync(file, 'utf8');
const head = () => git(['rev-parse','HEAD']).toString().trim();
const clean = revision => {
  check(head() === revision, 'HEAD moved. Replan on current main.');
  check(!git(['status','--porcelain','--untracked-files=normal']).length,
    'Use a clean isolated checkout, including its index.');
};
const local = file => {
  check(!lstatSync(file).isSymbolicLink() && realpathSync(file) === resolve(file),
    'Unexpected symlink: '+file);
  return readFileSync(file);
};

// EXT_meshopt_compression may reserve a URI-less second buffer for the
// decoded data. Require every such view to decode from the GLB's BIN chunk.
async function validateMeshopt(doc, bin) {
  const ext='EXT_meshopt_compression';
  const [source,target]=doc.buffers;
  const fits=({byteOffset=0,byteLength},limit)=>Number.isSafeInteger(byteOffset)&&byteOffset>=0&&
    Number.isSafeInteger(byteLength)&&byteLength>0&&byteOffset<=limit-byteLength;
  check(doc.extensionsRequired?.includes(ext)&&doc.extensionsUsed?.includes(ext)&&
    target.extensions?.[ext]?.fallback===true&&fits(target,64*1024*1024)&&
    Array.isArray(doc.bufferViews)&&doc.bufferViews.some(view=>view.buffer===1),
    'Expected an embedded Meshopt fallback buffer');
  const {MeshoptDecoder}=await import('three/examples/jsm/libs/meshopt_decoder.module.js');
  await MeshoptDecoder.ready;
  let decoded=0;
  for(const view of doc.bufferViews) {
    const data=view.extensions?.[ext];
    if(view.buffer===0&&!data) {
      check(fits(view,source.byteLength),'Invalid embedded view');
      continue;
    }
    check(view.buffer===1&&fits(view,target.byteLength)&&data?.buffer===0&&fits(data,source.byteLength)&&
      Number.isSafeInteger(data.count)&&data.count>0&&Number.isSafeInteger(data.byteStride)&&
      data.count*data.byteStride===view.byteLength&&
      (data.mode==='ATTRIBUTES'?data.byteStride>0&&data.byteStride<=256&&data.byteStride%4===0:
        data.mode==='TRIANGLES'&&data.count%3===0&&[2,4].includes(data.byteStride))&&
      (data.filter===undefined||data.filter==='NONE'),'Invalid embedded Meshopt view');
    decoded+=view.byteLength;
    check(decoded<=target.byteLength,'Meshopt decode exceeds buffer');
    const start=data.byteOffset??0;
    MeshoptDecoder.decodeGltfBuffer(new Uint8Array(view.byteLength),data.count,data.byteStride,
      bin.subarray(start,start+data.byteLength),data.mode);
  }
}

async function validateModel(b) {
  check(b.length >= 40 && b.toString('ascii',0,4)==='glTF' && b.readUInt32LE(4)===2 &&
    b.readUInt32LE(8)===b.length && b.toString('ascii',16,20)==='JSON','Invalid GLB 2 header');
  const end = 20 + b.readUInt32LE(12);
  check(end%4===0 && end+8<=b.length && b.readUInt32LE(end+4)===0x004e4942 &&
    end+8+b.readUInt32LE(end)===b.length,'Invalid GLB chunks');
  const doc = JSON.parse(b.toString('utf8',20,end));
  check(doc.asset?.version==='2.0' && doc.meshes?.length && doc.scenes?.length &&
    Array.isArray(doc.buffers) && [1,2].includes(doc.buffers.length) &&
    Number.isSafeInteger(doc.buffers[0].byteLength) && doc.buffers[0].byteLength>0 &&
    doc.buffers[0].byteLength<=b.length-end-8 &&
    ![...doc.buffers,...doc.images??[]].some(item=>'uri' in item),
    'Expected a self-contained GLB with a scene and mesh');
  if(doc.buffers.length===2) await validateMeshopt(doc,b.subarray(end+8));
}

async function validatePair(pair, glb, poster) {
  check(sha(glb)===pair.sha && glb.length===pair.bytes && sha(poster)===pair.posterSHA,
    'Model/poster pair does not match its reviewed hashes and size');
  await validateModel(glb);
  const image = sharp(poster,{failOn:'warning',limitInputPixels:24000000});
  const meta = await image.metadata();
  check(meta.format==='webp' && (meta.pages??1)===1 && !meta.exif && !meta.xmp,
    'Expected a single WebP without EXIF or XMP');
  await image.stats(); // Decode the complete poster, including on rollback.
}

function identity(id, pair) {
  check(fullHash.test(pair.sha) && fullHash.test(pair.posterSHA) &&
    Number.isSafeInteger(pair.bytes) && pair.bytes>0, 'Invalid release fingerprints');
  return {
    id, sha:pair.sha, bytes:pair.bytes, posterSHA:pair.posterSHA,
    path:'/studio/anatomy/nas/'+id+'-'+pair.sha.slice(0,16)+'.glb',
    poster:'/studio/anatomy/library-thumbnails/'+id+'-'+pair.posterSHA.slice(0,16)+'.webp',
    key:'models/'+id+'/'+pair.sha+'/web.glb',
  };
}

async function loadPair(id, pair) {
  const expected = identity(id,pair);
  for(const k of Object.keys(expected)) check(pair[k]===expected[k],'Unexpected '+k+' in saved pair');
  await validatePair(pair,local('public'+pair.path),local('public'+pair.poster));
}

// Change only an exact, unique integration point. Each slug owns one reversible
// line in each affected source file. Other releases and original bytes survive.
function insert(files,file,anchor,line,remove=false) {
  let source = files.get(file) ?? local(file).toString();
  check(source.split(anchor).length===2,'Review changed integration point in '+file);
  check(source.split(line).length===(remove?2:1),'Unexpected release state in '+file);
  files.set(file,remove ? source.replace(line,'') : source.replace(anchor,()=>line+anchor));
}

function visibility(files,id,restore) {
  const quoted = JSON.stringify(id);
  insert(files,lib+'public-registry.mjs','.map(asset=>ASTRONOMY_SPIN',
    '.filter(asset=>asset.id!=='+quoted+')\n',restore);
  insert(files,lib+'model-information-records.mjs',';\n',
    '.filter(([id])=>id!=='+quoted+')',restore);
  insert(files,page,'  const metadata = publicStudioMetadata(',
    '  if ((await searchParams)?.model === '+quoted+') return <main className="nas-shell" style={{paddingBlock:"8rem"}}><h1>This model is unavailable</h1><a href="/institute/3d-studio?view=library">Browse the model library</a></main>;\n',restore);
}

function putFile(files,path,bytes) {
  if (existsSync(path)) {
    check(local(path).equals(bytes),'Refusing to overwrite '+path);
    check(git(['ls-files','--',path]).length,'Untracked asset already exists');
  } else {
    check(!git(['ls-files','--',path]).length,'Tracked asset missing. Expand sparse checkout.');
    check(realpathSync(dirname(path))===resolve(dirname(path)),'Unexpected asset directory');
    files.set(path,bytes);
  }
}
function selectPair(files,pair,remove=false) {
  const {id,path,sha,bytes,key,poster} = pair;
  const asset = {sourceSHA256:sha,bytes,byteBudget:bytes,deliveryURL:path,thumbnailURL:poster};
  const entry = {id,path,sha,bytes,key,type:'model/gltf-binary'};
  const q = JSON.stringify(id);
  insert(files,lib+'public-registry.mjs','.map(asset=>ASTRONOMY_SPIN',
    '.map(asset=>asset.id==='+q+' ? Object.freeze({...asset,...'+JSON.stringify(asset)+'}) : asset)\n',remove);
  insert(files,lib+'model-cdn.mjs','const allowed = new Map(entries.map',
    'entries.push('+JSON.stringify(entry)+');\n',remove);
  insert(files,lib+'studio-library-thumbnails.mjs','});\n\n// Content-addressed WebP',
    '  ...{'+q+':'+JSON.stringify(poster)+'},\n',remove);
  // Never let a larger discovery preview of an older revision win over the poster.
  insert(files,lib+'studio-library-thumbnails.mjs','.map(([id, version]) =>',
    '.filter(([id])=>id!=='+q+')',remove);
}

// Use a private Git index for the candidate. Apply a single full-index binary
// patch under the real index lock, without --reject, --3way or force.
function stage(files,revision) {
  const scratch = mkdtempSync(join(tmpdir(),'nas-studio-index-'));
  const env = {...process.env,GIT_INDEX_FILE:join(scratch,'index')};
  try {
    git(['read-tree',revision],{env});
    for (const [path,data] of files) {
      const blob = git(['hash-object','-w','--stdin'],{input:data}).toString().trim();
      git(['update-index','--add','--cacheinfo','100644',blob,path],{env});
    }
    const patch = git(['diff','--cached','--binary','--full-index','--no-ext-diff','--no-renames',revision],{env});
    check(patch.length,'No changes');
    git(['apply','--index','--check','-'],{input:patch});
    clean(revision);
    git(['apply','--index','-'],{input:patch});
  } finally {
    rmSync(scratch,{recursive:true,force:true});
  }
}

async function run() {
  const {values,positionals:[action,id,...rest]} = parseArgs({
    allowPositionals:true,options:{stage:{type:'string'},handoff:{type:'string'},tested:{type:'string'}},
  });
  check(['replace','rollback','unpublish','restore','verify'].includes(action) &&
    /^[a-z0-9]+(-[a-z0-9]+)*$/.test(id??'') && !rest.length,
    'Usage: node scripts/studio-release.mjs replace|rollback|unpublish|restore|verify ID [--handoff FILE | --tested PAIR] [--stage PLAN]');
  check((action==='replace')===Boolean(values.handoff) && (action==='rollback')===Boolean(values.tested) &&
    (!values.stage || (action!=='verify' && fullHash.test(values.stage))),'Check arguments');
  check(realpathSync('scripts/studio-release.mjs')===realpathSync(import.meta.filename),
    'Run this checkout’s script from its own root');
  check(!process.env.GIT_INDEX_FILE && !process.env.GIT_DIR && !process.env.GIT_WORK_TREE,
    'Run directly from the clean website root');
  check(!git(['rev-parse','--show-prefix']).toString().trim(),'Run from the website root');
  const revision = head();
  if(action!=='verify') clean(revision);
  const {PUBLIC_STUDIO_MODELS:models} = await import('../'+lib+'public-registry.mjs');
  const {STUDIO_LIBRARY_THUMBNAILS:thumbs} = await import('../'+lib+'studio-library-thumbnails.mjs');
  const {approvedCdnEntry} = await import('../'+lib+'model-cdn.mjs');
  const {publicStudioSearchRecords:search} = await import('../'+lib+'public-model-discovery.mjs');
  const files = new Map();
  const historyPath = 'scripts/studio-pairs/'+id+'.json';
  const history = existsSync(historyPath) ? JSON.parse(local(historyPath)) : [];
  const rows = models.filter(a=>a.id===id);
  const url = '/institute/3d-studio?model='+id;
  const listed = search.filter(item=>item.href===url).length;
  const receipt = {action,id,url,revision};
  if (action==='restore') {
    check(!rows.length && !listed,'Already listed');
    if(history.length) await loadPair(id,history.at(-1));
    visibility(files,id,true);
  } else {
    check(rows.length===1 && listed===1,'Require one existing public Studio model and search result');
    const [a] = rows;
    if(action==='unpublish') {
      check(!['heart','hand-and-forearm','human-wrist-cutaway'].includes(id),
        'Default or paired view requires coordinated review');
      visibility(files,id,false);
    } else {
      check(!['heart','hand-and-forearm','human-wrist-cutaway'].includes(id),
        'Default or paired view requires coordinated review');
      const current = approvedCdnEntry(a,new URL(a.deliveryURL,base),base);
      check(current && thumbs[id]?.startsWith('/studio/anatomy/library-thumbnails/') &&
        (!a.thumbnailURL || a.thumbnailURL===thumbs[id]),'Requires an approved standalone GLB and matching local poster');
      const before = identity(id,{...current,posterSHA:sha(local('public'+thumbs[id]))});
      check(before.path===a.deliveryURL && before.key===current.key && before.poster===thumbs[id],
        'Nonstandard delivery paths require manual review');
      await loadPair(id,before);
      receipt.before=before;
      receipt.pairId=sha(json(before));
      if(history.length) check(sha(json(history.at(-1)))===receipt.pairId,
        'History drift. Reconcile before replacing.');
      if(action==='verify') {
        const res=await fetch(cdn+before.key,{redirect:'error',signal:AbortSignal.timeout(60000)});
        check(res.ok && sha(Buffer.from(await res.arrayBuffer()))===before.sha,'CDN verification failed');
        console.log(json({...receipt,verified:true}));
        return;
      }
      if(history.length) {
        if(receipt.pairId!==sha(json(history[0]))) selectPair(files,before,true);
      } else history.push(before);
      let after;
      if(action==='replace') {
        const handoff = JSON.parse(text(values.handoff));
        const {glb,poster} = handoff.webFilesOnly;
        check(handoff.registry.id===id && handoff.registry.sourceSHA256===glb.sha256 &&
          handoff.registry.bytes===glb.bytes && glb.contentType==='model/gltf-binary' &&
          poster.contentType==='image/webp','Wrong model or inconsistent handoff');
        after=identity(id,{sha:glb.sha256,bytes:glb.bytes,posterSHA:poster.sha256});
        check(handoff.registry.deliveryURL===after.path && handoff.registry.posterPath===after.poster &&
          glb.proposedObjectKey===after.key,'Wrong model, poster or S3 key');
        check(!history.some(h=>h.sha===after.sha || h.posterSHA===after.posterSHA),
          'Use a fresh pair or roll back to a tested pair');
        const source = p=>local(resolve(dirname(values.handoff),p));
        const body=source(glb.path), image=source(poster.path);
        check(image.length===poster.bytes,'Poster size mismatch');
        await validatePair(after,body,image);
        putFile(files,'public'+after.path,body);
        putFile(files,'public'+after.poster,image);
      } else {
        after=history.find(h=>sha(json(h))===values.tested);
        check(after && values.tested!==receipt.pairId,'Choose a previous tested pair ID from its QA receipt');
        await loadPair(id,after);
      }
      const pairId=sha(json(after));
      if(pairId!==sha(json(history[0]))) selectPair(files,after);
      files.set(historyPath,json([...history,after]));
      Object.assign(receipt,{after,nextPairId:pairId,profile:'nas-3d-studio',cdn:cdn+after.key});
    }
  }
  receipt.files=Object.fromEntries([...files].map(([path,data])=>[path,sha(data)]));
  const plan=sha(json(receipt));
  if(values.stage) {
    check(values.stage===plan,'Stale plan. Review the current revision and both assets again.');
    stage(files,revision);
  }
  console.log(json({...receipt,plan,staged:Boolean(values.stage)}));
}
run().catch(error=>{console.error(error.message);process.exitCode=1;});
