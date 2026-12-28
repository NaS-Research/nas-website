// Coordinates and control points are illustrative placements in the display mesh.
// Pathways are independent of the renderer. A node may be referenced by several projections.
export const scene = {
  schemaVersion: 1,
  id: 'dopamine', domain: 'neuroscience', title: 'Dopamine pathways',
  frame: {id:'brain-winkler-02', units:'relative', axes:['posterior','superior','left'], origin:'oriented mesh center'},
  anatomy: {file:'brain.glb',sha256:'b8c5041b0ea0f7b7259760741fe453211e1c17d3af18c1b7ad87fe8724d3d800',asset:'Brain for Blender',
    credit:'Anderson Winkler · CC BY-SA 3.0',source:'https://brainder.org/research/brain-for-blender/'},
  exterior:{url:'https://d2jscton1nmbq9.cloudfront.net/models/brain/2cd5e7178f1e5de707bb97c2c06f6c34fb5aaad28132445c0afcb4f0fd67c811/web.glb',sha256:'2cd5e7178f1e5de707bb97c2c06f6c34fb5aaad28132445c0afcb4f0fd67c811',bytes:2570592,
    source:'https://github.com/thebuggeddev/anatomy/tree/8c0e6f321a47f895ae58ce098028b92774733ee9'},
  cameras: { side:[.12,.075], front:[Math.PI/2,0], top:[0,Math.PI/2] },
  presentation: {motion:'illustrative-direction', evidence:'schematic', scope:'Left-sided schematic', timeUnit:null},
  nodes: [
    {id:'vta', short:'VTA', name:'Ventral tegmental area', position:[0.1259,-0.1529,0.042], slot:'sw', role:'Origin',
      note:'A small region near the midline of the midbrain. Different populations here project to the prefrontal cortex and nucleus accumbens. A shared origin does not imply that one neuron branches to both.', refs:['puig','haber','saunders']},
    {id:'pfc', short:'Prefrontal cortex', name:'Prefrontal cortex', position:[-0.6453,0.286,0.4876], slot:'nw', role:'Target',
      note:'At the front of the brain, dopamine helps tune the activity of networks that hold information in mind and support learning.',refs:['puig']},
    {id:'snc', short:'SNc', name:'Substantia nigra pars compacta', position:[0.1549,-0.2074,0.135], slot:'se', role:'Origin',
      note:'Dopamine neurons in this part of the midbrain project to the dorsal striatum. The diagram emphasizes one major projection from this region.',refs:['haber','kwon']},
    {id:'str', short:'Dorsal striatum', name:'Dorsal striatum', position:[-0.2306,0.1097,0.1466], slot:'ne', role:'Target',
      note:'This deep region includes dorsal parts of the caudate nucleus and putamen. Dopamine here helps shape how circuits select and coordinate actions.',refs:['haber','provost','saunders']},
    {id:'nac', short:'Accumbens', name:'Nucleus accumbens', position:[-0.269396,-0.083414,0.111339], slot:'ne', role:'Target',
      note:'The nucleus accumbens belongs to the ventral striatum. Dopamine here can help a cue acquire motivational value. The MRI shows the whole left accumbens area, without separating core and shell.',refs:['haber','saunders']}
  ],
  // Representative illustration endpoints on the source surfaces. Never measured fibers.
  targets:{"nac":[[-0.328004,-0.085139,0.176907],[-0.205603,-0.037452,0.077647],[-0.231297,-0.158886,0.125098],[-0.312084,-0.027691,0.087352],[-0.292787,-0.104799,0.102044],[-0.187459,-0.102218,0.106853],[-0.347468,-0.062421,0.124591],[-0.265599,-0.060063,0.067806],[-0.238392,-0.101694,0.136536],[-0.295176,-0.064887,0.134614],[-0.239139,-0.104441,0.085645],[-0.301209,-0.111831,0.148162],[-0.267809,-0.133361,0.12606],[-0.20231,-0.129979,0.13432],[-0.313025,-0.06871,0.092805],[-0.317484,-0.030867,0.129559],[-0.255988,-0.076022,0.110187],[-0.348398,-0.022771,0.104479],[-0.212679,-0.073004,0.0996],[-0.277472,-0.044555,0.101757],[-0.21338,-0.138666,0.0979]],"pfc":[[-0.7431,0.2318,0.4321],[-0.6689,0.3314,0.4195],[-0.6524,0.3413,0.4278],[-0.6473,0.366,0.4098],[-0.5649,0.3959,0.4484],[-0.559,0.3967,0.4547],[-0.5379,0.4069,0.4643],[-0.5213,0.4053,0.4804],[-0.487,0.3542,0.4919],[-0.4947,0.3084,0.4758],[-0.5092,0.2614,0.4659],[-0.5118,0.2265,0.4524],[-0.5357,0.1308,0.509],[-0.5713,0.109,0.4833],[-0.5947,0.0647,0.4869],[-0.6406,0.0515,0.483],[-0.6818,0.0473,0.4845],[-0.74,0.0592,0.4966],[-0.7476,0.1364,0.5001],[-0.7629,0.1645,0.4794],[-0.7564,0.1781,0.4684]],"str":[[-0.3444,0.1168,0.1612],[-0.2981,0.1237,0.1325],[-0.2545,0.132,0.1206],[-0.2204,0.0871,0.0985],[-0.1693,0.025,0.0965],[-0.1605,0.0703,0.1261],[-0.1063,0.1269,0.1604],[-0.132,0.1594,0.2019],[-0.2102,0.1276,0.2058],[-0.2973,0.0734,0.2068],[-0.3745,0.0891,0.164],[-0.272,0.0525,0.3139],[-0.2361,0.0859,0.291],[-0.1937,0.0885,0.2697],[-0.141,0.0116,0.2928],[-0.0793,-0.021,0.3346],[-0.0359,-0.0018,0.3239],[-0.0553,0.0682,0.3559],[-0.1172,0.0514,0.3699],[-0.2052,-0.0073,0.3859],[-0.261,-0.0089,0.3464]]},
  sharedOriginCurve:[[-.15,.028,.083],[-.422,.14,.242]],
  layers:[
    {id:'mesocortical', name:'Mesocortical', color:'#74deef', from:'vta', to:'pfc', kind:'projection',
     path:[[-.15,-.058,.083],[-.422,-.046,.242]], spread:[.12,.21,.18],
     purpose:'Working memory and learning', refs:['puig','kwon','ellwood']},
    {id:'nigrostriatal', name:'Nigrostriatal', color:'#ffb16c', from:'snc', to:'str', kind:'projection',
     path:[[.085,-.017,.178],[-.068,.089,.21]], spread:[.118,.085,.13],
     purpose:'Action selection and movement', refs:['haber','provost','kwon','saunders']},
    {id:'mesolimbic', name:'Mesolimbic', color:'#ff93cc', from:'vta', to:'nac', kind:'projection',
     path:[[.036,-.254,.074],[-.155,-.21,.113]], spread:[.08,.096,.092],
     purpose:'Learning to approach a cue', refs:['saunders','haber']}
  ],
  references:[
  {
    id:'saunders',authors:'B. T. Saunders et al. · 2018',
    title:'Dopamine neurons create Pavlovian conditioned stimuli with circuit-defined motivational properties',
    url:'https://neuroscience.stanford.edu/sites/default/files/saundersetal2018.pdf#page=9',
    note:'Rats approached a cue paired with activation of VTA neurons projecting to the accumbens core. The shell group differed. See Figures 7 and 8.'
  },
  {
    id:'ellwood',authors:'I. T. Ellwood et al. · 2017',
    title:'Tonic or phasic stimulation of dopaminergic projections to prefrontal cortex causes mice to maintain or deviate from previously learned behavioral strategies',
    url:'https://escholarship.org/content/qt7xh2j805/qt7xh2j805_noSplash_1dedbc62bbb0a96800a722f1b1ca3d2d.pdf',
    note:'Activity patterns in mouse projections from the VTA to the prefrontal cortex influenced strategy use.'
  },
  {
    "id": "puig",
    "authors": "M. V. Puig et al. · 2014",
    "title": "Dopamine modulation of learning and memory in the prefrontal cortex",
    "url": "https://www.frontiersin.org/journals/neural-circuits/articles/10.3389/fncir.2014.00093/full",
    "note": "Prefrontal dopamine projections and working memory. See Figure 1."
  },
  {
    "id": "haber",
    "authors": "S. N. Haber & B. Knutson · 2010",
    "title": "The reward circuit: Linking primate anatomy and human imaging",
    "url": "https://web.stanford.edu/~knutson/bad/haber10.pdf#page=14",
    "note": "Midbrain projections to striatal territories. See Figure 9."
  },
  {
    "id": "provost",
    "authors": "J.-S. Provost et al. · 2015",
    "title": "Neuroimaging studies of the striatum in cognition. Part I: Healthy individuals",
    "url": "https://www.frontiersin.org/journals/systems-neuroscience/articles/10.3389/fnsys.2015.00140/full",
    "note": "The caudate and putamen in action selection and cognition."
  },
  {
    "id": "kwon",
    "authors": "H. G. Kwon & S. H. Jang · 2014",
    "title": "Differences in neural connectivity between the substantia nigra and ventral tegmental area in the human brain",
    "url": "https://www.frontiersin.org/journals/human-neuroscience/articles/10.3389/fnhum.2014.00041/full",
    "note": "Human imaging evidence, overlap and limits of tract reconstruction."
  }
]
}
export function validate(s){
  const check=(valid,what)=>{if(!valid)throw Error('Scene error in '+what)}
  const ids=items=>{const set=new Set(items.map(o=>o.id));check(set.size===items.length && items.every(o=>/^[a-z][a-z0-9-]*$/.test(o.id)), 'IDs');return set}
  const triple=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)
  const nodes=ids(s.nodes),refs=ids(s.references);ids(s.layers)
  check(s.schemaVersion===1 && s.frame.units && s.presentation.evidence==='schematic' && s.presentation.timeUnit===null,'units and scope')
  for(const n of s.nodes)check(n.name&&n.note&&triple(n.position),'node '+n.id)
  check(s.sharedOriginCurve?.length===2&&s.sharedOriginCurve.every(triple),'shared origin display curve')
  for(const e of s.layers){
    check(nodes.has(e.from)&&nodes.has(e.to)&&e.from!==e.to,'endpoints '+e.id)
    if(s.targets?.[e.to])check(s.targets[e.to].length===21&&s.targets[e.to].every(triple),'illustrative endpoints')
    check(e.path.length===2&&e.path.every(triple)&&triple(e.spread)&&/^#[a-f0-9]{6}$/i.test(e.color),'drawing '+e.id)
  }
  for(const x of [...s.nodes,...s.layers])check(x.refs.length&&x.refs.every(r=>refs.has(r)),'citations '+x.id)
  for(const r of s.references)check(new URL(r.url).protocol==='https:',r.id)
  return s
}
