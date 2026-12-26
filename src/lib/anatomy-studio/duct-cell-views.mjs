import {DoubleSide, MeshBasicMaterial} from 'three';

// One adult human intralobular pancreatic duct cell. The stains illustrate
// reported patterns on the reconstruction. They are not specimen measurements.
export const DUCT_VIEWS = Object.freeze([
  {id:'cell', label:'Single cell', description:'Short microvilli face the duct lumen above. The nucleus sits closer to the basal surface, above the basement membrane.'},
  {id:'neighbors', label:'Neighbors', description:'Adjacent cells meet along folded side membranes. Tight junctions near the lumen separate the apical and basolateral surfaces.'},
  {id:'transport', label:'Transport', description:'During secretion, NBCe1 brings in bicarbonate (mint) and sodium (light blue). SLC26A6 exchanges chloride (gold) for bicarbonate. CFTR recycles chloride and can conduct bicarbonate. The sodium–potassium pump brings in potassium (pink). Water (blue) follows osmotically. Arrows show direction only.'},
  {id:'he', label:'H&E', description:'Simulated H&E staining shows blue-violet nuclei and pink cytoplasm in the duct lining.'},
  {id:'pas', label:'Alcian–PAS', description:'Simulated Alcian blue–PAS highlights the basement membrane in magenta. A healthy small duct usually shows little acidic mucus in the lumen.'},
  {id:'aq', label:'AQP1', description:'Simulated immunoperoxidase staining marks aquaporin 1 in brown along the luminal and basolateral membranes. Blue-violet marks the nuclei.'},
  {id:'if', label:'KRT7 / CFTR', description:'Simulated immunofluorescence shows keratin 7 in green, patchy apical CFTR in coral and nuclei in blue. Brightness does not measure protein abundance.'},
  {id:'tem', label:'Grayscale', description:'Explore microvilli and junctions at the upper edge in this grayscale 3D relief inspired by electron microscopy. This is not a TEM section.'},
].map(Object.freeze));

const groups = [
  {Cell:8, Interior:20, Apical:3, Junction:4, Basal:3},
  {Neighbours:15, Cilium:2, Transport:16},
];
const originals = new WeakMap();
const stains = new Set(['he','pas','aq','if']);
const visibleInStains = new Set(['cytoplasm','apex','side','base','junction','neighbor','microvilli','chromatin','nuclear','envelope']);
const role = ({userData:{anatomy,domain}}) => anatomy === 'apex' && domain === 'Cell' ? 'side' : anatomy;

export function prepareDuctCell(gltf, root) {
  const invalid = () => { throw new Error('The pancreatic duct cell does not match the reviewed layers.'); };
  if (gltf.asset?.extras?.id !== 'NAS.GI01.PANCREAS.DUCTCELL.v02' ||
      gltf.scenes?.length !== 2 || gltf.scene !== gltf.scenes[0]) invalid();

  // Validate both scenes before attaching either. The optional layers share
  // the cell's coordinate system and must never be fitted independently.
  gltf.scenes.forEach((scene, i) => {
    const expected = groups[i];
    const names = new Set(scene.children.map(child => child.name));
    if (names.size !== scene.children.length || names.size !== Object.keys(expected).length) invalid();
    for (const group of scene.children) {
      if (group.children.length !== expected[group.name]) invalid();
      for (const node of group.children) {
        if (!node.isMesh || !node.geometry.attributes.position?.count || !node.material?.isMaterial ||
            node.userData.domain !== group.name || !node.userData.anatomy) invalid();
      }
    }
  });
  for (const scene of gltf.scenes) {
    scene.scale.setScalar(.24);
    scene.position.set(0,0,4.57 * .24);
    for (const group of scene.children) {
      group.visible = scene === gltf.scene;
      for (const mesh of group.children) originals.set(mesh, mesh.material);
    }
    root.add(scene);
  }
  return root;
}

export function ductCellVisible(node, viewId) {
  const {domain} = node.userData;
  const stain = stains.has(viewId);
  if (domain === 'Cilium') return false;
  if (domain === 'Transport') return viewId === 'transport';
  if (domain === 'Neighbours' && !stain && viewId !== 'neighbors' && viewId !== 'tem') return false;
  return !stain || visibleInStains.has(role(node)) || (viewId === 'if' && role(node) === 'keratin');
}

// Match the reviewed study's local-coordinate pattern on the apical surfaces.
function patchyCFTR(shader) {
  shader.vertexShader = 'varying vec3 loc;\n' + shader.vertexShader.replace(
    '#include <begin_vertex>', '#include <begin_vertex>\nloc=position;');
  shader.fragmentShader = 'varying vec3 loc;\n' + shader.fragmentShader.replace(
    '#include <map_fragment>', `#include <map_fragment>
    float w=sin(loc.x*3.3+loc.z*1.2)+.51*cos(loc.x*7.4-loc.y*4.)+.28*sin(15.*loc.z+loc.x*26.);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.054,.075),smoothstep(.20,1.05,w));`);
}

// Caller owns the returned material. Textures stay shared with the GLB.
export function ductCellMaterial(node, viewId) {
  const original = originals.get(node) ?? node.material;
  const name = role(node);
  const nucleus = ['nuclear','envelope','chromatin'].includes(name);
  const apical = name === 'apex' || name === 'microvilli';
  const basal = name === 'base';
  if (viewId === 'if') {
    const color = nucleus ? '#4859cc' : basal ? '#071115' : apical ? '#0a4026' : name === 'keratin' ? '#32efa0' : '#126536';
    const material = new MeshBasicMaterial({map:original.map, color, side:DoubleSide, toneMapped:false});
    if (apical && ['Apical','Neighbours'].includes(node.userData.domain)) material.onBeforeCompile = patchyCFTR;
    return material;
  }
  const material = original.clone();
  if (!stains.has(viewId) && viewId !== 'tem') return material;
  material.vertexColors = false;
  material.roughness = .74;
  material.clearcoat = .01;
  material.metalness = 0;
  material.normalScale.setScalar(.21);
  if (viewId === 'he') {
    material.color.set(nucleus ? (name === 'chromatin' ? '#46246b' : '#8e69b8') :
      name === 'ribosome' ? '#985583' : basal ? '#cb719c' : apical ? '#ec8a9e' : name === 'mito' ? '#de759c' : '#f6aebf');
  } else if (viewId === 'pas') {
    material.color.set(nucleus ? '#8574ad' : basal ? '#b61e74' : apical ? '#d997b3' : '#e3c8cc');
  } else if (viewId === 'aq') {
    const side = name === 'side' || name === 'junction' || node.name.includes('margin');
    const membrane = apical || side || node.name.includes('Basal_plasma') ||
      (node.name.startsWith('Basal_') && node.userData.domain === 'Cell');
    material.color.set(nucleus ? '#8c91b9' : basal ? '#cfbca3' : membrane ? '#8e4f27' : '#ddd4bd');
  } else {
    material.map = material.metalnessMap = material.roughnessMap = null;
    material.color.set(nucleus ? (name === 'chromatin' ? '#232323' : '#777777') :
      name === 'mito' ? '#515151' : name === 'cristae' ? '#bdbdbd' : name === 'junction' ? '#353535' :
      name === 'cytoplasm' ? '#bcbcbc' : '#818181');
  }
  return material;
}
