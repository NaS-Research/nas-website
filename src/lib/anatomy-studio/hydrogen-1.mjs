const nist='https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=H&ascii=ascii';
const ciaaw='https://ciaaw.org/hydrogen.htm';
const id='hydrogen-1',label='Hydrogen-1 (¹H) · Protium';
function hydrogenOne(receipt) {
 const {sha256:sourceSHA256,bytes:byteBudget,assets:sources,isotope:key,samples}=receipt;
 const approvedForWebsite=sourceSHA256==='4a25a26eb3967604ffbd74fae320657144b7ceb21db22f787bf2f0acc057f730';
 return {
  id,label,structures:[{id,label}],sourceSHA256,byteBudget,preserveMaterials:true,
  deliveryScope:'nas-public-website',deliveryApproved:approvedForWebsite,publicationApproved:approvedForWebsite,
  thumbnailURL:'/studio/anatomy/library-thumbnails/hydrogen-1-1f2d7cf63bfe8b7e.webp',
  deliveryURL:'/studio/anatomy/nas/hydrogen-1-4a25a26eb3967604.glb',bytes:byteBudget,rights:{publicWebsiteUseAuthorized:approvedForWebsite},
  taxonomy:{collection:'molecules',subcollection:'Atoms',scale:'atomic',systems:[],biologicalGroups:[]},
  studioInfo:{subtitle:'Neutral hydrogen · 1s¹',description:'One proton, one electron and no neutrons.',
   view:'Hydrogen-1 · Four representations',sources:[{label:'NIST · Representative composition',href:nist},{label:'CIAAW · Natural variation and stability',href:ciaaw},
    {label:'OpenStax · The hydrogen atom',href:'https://openstax.org/books/university-physics-volume-3/pages/8-1-the-hydrogen-atom'}]},
  viewProfile:{openingFrame:{width:4,height:4,fov:26,up:[0,1,0]},openingDirection:[0,0,1],
   minDistance:4.6,atomicViews:{field:'hydrogen-1s',revision:'v02',initial:'rho',sources,samples,sourceSHA256,
    atom:{element:'Hydrogen',symbol:'H',mass:1,number:1,charge:0,key,status:'Stable',statusSource:ciaaw,percent:99.9885,
     composition:{kind:'terrestrial',defaultMass:1,source:nist}},
    layers:{
     rho:{label:'Electron Cloud',names:['samples'],note:'Brightness shows projected 1s density. The 48,000 dots sample possible positions of the same electron. The cloud has no sharp edge.'},
     iso90:{label:'Probability Surface',names:['boundary','section176','section240'],note:'A sphere of radius 140.82 pm encloses 90% of the probability. The other 10% lies outside. This cutaway shares the cloud’s scale. Yellow shows higher density, purple lower.'},
     bohr:{label:'Bohr Model',names:['schematicProton','electron'],note:'The orbit illustrates Bohr’s model. A real electron has no fixed path around the proton. Sizes and timing are illustrative.'},
     nucleus:{label:'Nucleus',names:['proton'],note:'Hydrogen-1 has one proton and no neutrons. The proton is enlarged separately. Its size and color are illustrative.'}
    }
   }}
 };
}

export const HYDROGEN_ONE=Object.freeze(hydrogenOne({
  "isotope": "NAS.ATOM.Z001.A001.q0",
  "sha256": "4a25a26eb3967604ffbd74fae320657144b7ceb21db22f787bf2f0acc057f730",
  "bytes": 3116620,
  "samples": 48000,
  "assets": {
    "NAS.ATOM.Z001.A001.q0.rho.v02": "0b197d54b1f5e10e6b94a0e2f350b26bf3896eedf21808ad25c9fa6326a83fcb",
    "NAS.ATOM.Z001.A001.q0.iso90.v02": "e1cc896e235e630f46b602948dd0af7717b6e5cd15bdc7a61a690394c4e052ee",
    "NAS.ATOM.Z001.A001.q0.bohr.v02": "cdc9cc45a19a7538a535c8da04d540f1ccfead9d4cfa43f4510a36cc563b9c80",
    "NAS.ATOM.Z001.A001.q0.nucleus.v02": "1a8bda0eb4e98bf67af5b7f71c2d2e523db9afd5b922bbad55f28f10b1e08913"
  }
}));
