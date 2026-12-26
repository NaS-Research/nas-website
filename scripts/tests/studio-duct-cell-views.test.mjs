import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import sharp from 'sharp';
import {DoubleSide, Group, ShaderLib, Vector3} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {DUCT_VIEWS, ductCellMaterial, ductCellVisible, prepareDuctCell} from '../../src/lib/anatomy-studio/duct-cell-views.mjs';
import {disposeModel} from '../../src/lib/anatomy-studio/model-scene.mjs';

test('Pancreatic duct cell uses the reviewed two-scene GLB and eight local views', async t => {
  const file = new URL('../../public/studio/anatomy/nas/pancreatic-duct-epithelial-cell-8fe4f24244ebf621.glb',import.meta.url);
  const bytes = readFileSync(file);
  assert.equal(bytes.length,25732332);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),'8fe4f24244ebf621ff7d2b030734d427ab8f93604e22832d1629045aba5008cb');
  const json = JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
  assert.ok([...json.buffers,...json.images].every(item => !('uri' in item)));

  // Decode the embedded textures for the real Three loader in Node.
  const previous = {self:globalThis.self, createImageBitmap:globalThis.createImageBitmap};
  t.after(() => {
    for (const [name,value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[name];
      else globalThis[name] = value;
    }
  });
  globalThis.self = {URL};
  globalThis.createImageBitmap = async blob => {
    const {data,info} = await sharp(Buffer.from(await blob.arrayBuffer())).raw().toBuffer({resolveWithObject:true});
    return {width:info.width, height:info.height, data};
  };
  const gltf = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
  const root = new Group();
  const meshes = [];
  t.after(() => disposeModel(root));

  await t.test('Reject mismatched layers without attaching a partial model', () => {
    assert.throws(() => prepareDuctCell({...gltf,scenes:[gltf.scene]},root),/reviewed layers/);
    const layer = gltf.scenes[1].getObjectByName('Neighbours');
    const mesh = layer.children[0];
    mesh.userData.domain = 'Cell';
    assert.throws(() => prepareDuctCell(gltf, root),/reviewed layers/);
    mesh.userData.domain = 'Neighbours';
    assert.equal(root.children.length,0);
  });

  prepareDuctCell(gltf, root);
  root.traverse(node => { if (node.isMesh) meshes.push(node); });
  assert.equal(meshes.length,71);
  const find = (domain,anatomy) => meshes.find(m => m.userData.domain === domain && m.userData.anatomy === anatomy);
  await t.test('Both scenes share the same center and only the 38 cell meshes appear initially', () => {
    assert.equal(root.children.length,2);
    for (const scene of root.children) {
      assert.deepEqual(scene.scale.toArray(),[.24,.24,.24]);
      assert.ok(scene.localToWorld(new Vector3(0,0,-4.57)).length() < 1e-10);
    }
    const shown = [];
    root.traverseVisible(node => {if (node.isMesh) shown.push(node);});
    assert.equal(shown.length,38);
    assert.deepEqual(shown,meshes.filter(node => ductCellVisible(node,'cell')));
    for (const name of ['Neighbours','Transport','Cilium']) assert.equal(root.getObjectByName(name).visible,false);
  });

  await t.test('Each mode shows only its own context, structures and secretory arrows', () => {
    const counts = {cell:38,neighbors:53,transport:54,he:42,pas:42,aq:42,if:43,tem:53};
    assert.deepEqual(DUCT_VIEWS.map(v => v.id),Object.keys(counts));
    for (const {id,label,description} of DUCT_VIEWS) {
      assert.ok(label.length > 0 && label.length <= 14 && description.length > 30);
      const visible = meshes.filter(node => ductCellVisible(node,id));
      assert.equal(visible.length,counts[id],id);
      const count = domain => visible.filter(node => node.userData.domain === domain).length;
      assert.equal(count('Cilium'),0);
      assert.equal(count('Transport'),id === 'transport' ? 16 : 0);
      assert.equal(count('Neighbours'),['cell','transport'].includes(id) ? 0 : 15);
      assert.equal(visible.includes(find('Interior','keratin')),['cell','neighbors','transport','if','tem'].includes(id));
      assert.equal(visible.includes(find('Interior','mito')),['cell','neighbors','transport','tem'].includes(id));
    }
  });

  await t.test('H&E, Alcian–PAS and AQP1 use the reviewed anatomical domains', () => {
    for (const [mode,domain,role,color] of [
      ['he','Interior','chromatin','46246b'],['he','Cell','cytoplasm','f6aebf'],
      ['he','Cell','apex','f6aebf'],['he','Apical','apex','ec8a9e'],
      ['pas','Basal','base','b61e74'],['pas','Interior','nuclear','8574ad'],
      ['aq','Cell','side','8e4f27'],['aq','Apical','microvilli','8e4f27'],
      ['aq','Basal','base','cfbca3'],['aq','Cell','cytoplasm','ddd4bd'],
    ]) {
      const node = find(domain,role);
      const material = ductCellMaterial(node,mode);
      assert.equal(material.color.getHexString(),color);
      assert.equal(material.roughness,.74);
      assert.equal(material.clearcoat,.01);
      assert.deepEqual(material.normalScale.toArray(),[.21,.21]);
      assert.equal(material.map,node.material.map);
      material.dispose();
    }
  });

  await t.test('Simulated fluorescence restricts patchy CFTR to the seven apical surfaces', () => {
    const patches = [];
    for (const node of meshes.filter(m => ductCellVisible(m,'if'))) {
      const material = ductCellMaterial(node,'if');
      assert.ok(material.isMeshBasicMaterial && !material.toneMapped);
      assert.equal(material.side,DoubleSide);
      const shader = {...ShaderLib.basic};
      material.onBeforeCompile(shader);
      if (shader.fragmentShader.includes('smoothstep(.20,1.05,w)')) {
        assert.match(shader.vertexShader,/loc=position/);
        assert.ok(['apex','microvilli'].includes(node.userData.anatomy));
        patches.push(node.userData.domain);
      }
      if (node.userData.anatomy === 'keratin') assert.equal(material.color.getHexString(),'32efa0');
      if (node.userData.anatomy === 'nuclear') assert.equal(material.color.getHexString(),'4859cc');
      material.dispose();
    }
    assert.deepEqual(patches,['Apical','Apical','Apical','Neighbours','Neighbours','Neighbours','Neighbours']);
  });

  await t.test('Returning from grayscale and fluorescence restores the original surface without material mutation', () => {
    const node = find('Cell','cytoplasm');
    const original = node.material;
    const saved = original.color.clone();
    const gray = ductCellMaterial(node,'tem');
    assert.equal(gray.color.getHexString(),'bcbcbc');
    assert.equal(gray.map,null);
    assert.equal(gray.metalnessMap,null);
    assert.equal(gray.roughnessMap,null);
    assert.equal(gray.normalMap,original.normalMap);
    node.material = ductCellMaterial(node,'if');
    const restored = ductCellMaterial(node,'cell');
    assert.notEqual(restored,original);
    assert.ok(restored.isMeshPhysicalMaterial && restored.map?.image?.width > 0);
    assert.equal(restored.map,original.map);
    assert.ok(restored.color.equals(saved) && original.color.equals(saved));
    gray.dispose();
    node.material.dispose();
    restored.dispose();
    node.material = original;
  });
});

test('The duct cell has its own public route, Cellular Biology entry and approved model/poster pair',async()=>{
  const id='pancreatic-duct-epithelial-cell';
  const {PUBLIC_STUDIO_MODELS:models}=await import('../../src/lib/anatomy-studio/public-registry.mjs');
  const {publicStudioMetadata,publicStudioSearchRecords}=await import('../../src/lib/anatomy-studio/public-model-discovery.mjs');
  const {approvedCdnEntry}=await import('../../src/lib/anatomy-studio/model-cdn.mjs');
  const {filterStudioModels,studioModelTaxonomy}=await import('../../src/lib/anatomy-studio/library-taxonomy.mjs');
  const page=new URL('https://nasresearch.bio/institute/3d-studio?model='+id);
  const selected=models.filter(m=>m.id===id);
  assert.equal(selected.length,1);
  const [asset]=selected;
  assert.equal(publicStudioMetadata(id).alternates.canonical,page.href);
  assert.equal(publicStudioSearchRecords.filter(r=>r.href===page.pathname+page.search).length,1);
  assert.equal(studioModelTaxonomy(asset).collection,'cellular-biology');
  for(const query of ['Pancreas','Cellular Biology','duct epithelial','bicarbonate']) {
    assert.ok(filterStudioModels(models,{query}).some(m=>m.id===id));
  }
  for(const previous of ['pancreas','pancreatic-acinus-and-duct']){
    const prior=models.find(m=>m.id===previous);
    assert.ok(prior&&!prior.viewProfile?.ductFrames);
    assert.notEqual(prior.deliveryURL,asset.deliveryURL);
  }
  assert.equal(asset.structures[0].id,id);
  assert.deepEqual(Object.keys(asset.viewProfile.ductFrames),DUCT_VIEWS.map(v=>v.id));
  assert.ok(!asset.viewProfile.frontDirection);
  const cdn=approvedCdnEntry(asset,new URL(asset.deliveryURL,page),page);
  const pair=JSON.parse(readFileSync(new URL('../studio-pairs/'+id+'.json',import.meta.url))).at(-1);
  assert.equal(cdn.key,'models/'+id+'/'+asset.sourceSHA256+'/web.glb');
  assert.equal(cdn.key,pair.key);
  assert.equal(cdn.bytes,25732332);
  assert.equal(pair.poster,asset.thumbnailURL);
  const poster=readFileSync(new URL('../../public'+pair.poster,import.meta.url));
  assert.equal(createHash('sha256').update(poster).digest('hex'),pair.posterSHA);
  const {format,width,height}=await sharp(poster).metadata();
  assert.deepEqual([format,width,height],['webp',640,640]);
});
