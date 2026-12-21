// These names describe verified sibling representations of one structure in one GLB.
// Never infer equivalence from a model's title, taxonomy, mesh names or file paths.
export const MOLECULAR_VIEWS = Object.freeze([
  {id:'ribbon', label:'Ribbon'},
  {id:'ball-stick', label:'Ball & Stick'},
  {id:'surface', label:'Surface'},
  {id:'space-filling', label:'Space-filling'},
].map(Object.freeze));

// Separate exports must share the admitted Ribbon and represent distinct files.
export function molecularFileViews(asset) {
  const files = asset.viewProfile?.molecularFiles;
  if (!files?.ribbon || files.ribbon.sourceSHA256 !== asset.sourceSHA256 ||
      files.ribbon.deliveryURL !== asset.deliveryURL) return null;
  const seen = new Set();
  const views = MOLECULAR_VIEWS.filter(({id}) => {
    const file = files[id];
    if (!file?.deliveryURL || !/^[a-f0-9]{64}$/.test(file.sourceSHA256) ||
        seen.has(file.sourceSHA256) || seen.has(file.deliveryURL)) return false;
    seen.add(file.sourceSHA256);
    seen.add(file.deliveryURL);
    return true;
  });
  return views.length > 1 ? views : null;
}

function invalid() {
  throw new Error('The molecular views do not match the reviewed model.');
}

// Run once, after the Studio loader has verified the complete GLB digest.
// Reject malformed opt-ins before rendering overlapping or mislabeled geometry.
export function molecularViews(asset, scene) {
  const spec = asset.viewProfile?.molecularViews;
  if (!spec) return null;
  if (asset.taxonomy?.scale !== 'molecular' || asset.viewProfile.proteinContext ||
      spec.equivalent !== true || !/^[a-f0-9]{64}$/.test(asset.sourceSHA256) ||
      spec.sourceSHA256 !== asset.sourceSHA256 || !spec.layers ||
      Object.keys(spec.layers).length !== MOLECULAR_VIEWS.length) invalid();

  const names = MOLECULAR_VIEWS.map(({id}) => spec.layers[id]);
  if (new Set(names).size !== names.length ||
      names.some(name => typeof name !== 'string' || !name.trim())) invalid();

  const roots = new Set();
  const populated = new Set();
  function visit(node, owner) {
    if (names.includes(node.name)) {
      if (owner || roots.has(node.name)) invalid();
      roots.add(node.name);
      owner = node.name;
    }
    if (node.isMesh) {
      if (!owner) invalid();
      if (node.geometry?.attributes?.position?.count > 0 && (!node.isInstancedMesh || node.count > 0)) populated.add(owner);
    }
    for (const child of node.children) visit(child, owner);
  }
  visit(scene, null);
  if (populated.size !== names.length) invalid();
  return MOLECULAR_VIEWS.map((view, index) => ({
    ...view, hidden: names.filter((_, i) => i !== index),
  }));
}
