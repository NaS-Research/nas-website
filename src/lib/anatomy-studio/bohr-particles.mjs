// NIST CODATA 2022 rest masses in unified atomic mass units (Da).
// https://physics.nist.gov/cuu/Constants/Table/allascii.txt
const particles=[
 {node:'schematicProton',heliumNode:'schematic-protonA',name:'Proton',charge:'+1',mass:1.0072764665789},
 {node:'schematicNeutron',heliumNode:'schematic-neutronA',name:'Neutron',charge:'0',mass:1.00866491606},
 {node:'electron',heliumNode:'electronA',name:'Electron',charge:'−1',mass:0.0005485799090441},
];

export function bohrLegend(layer){
 return particles.flatMap(({node,heliumNode,...particle})=>{
  const mesh=layer.getObjectByName(node)??layer.getObjectByName(heliumNode);
  return mesh?[{...particle,color:'#'+mesh.material.color.getHexString()}]:[];
 });
}
