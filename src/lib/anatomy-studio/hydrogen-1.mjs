const nist='https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=H&ascii=ascii';
const ciaaw='https://ciaaw.org/hydrogen.htm';
const releases={
 1:'4a25a26eb3967604ffbd74fae320657144b7ceb21db22f787bf2f0acc057f730',
 2:'7f2612c5f4afbe0fcaf4d1ea9ce1ce3806181cd002b7cc331fb1671ebba43346',
 3:'faf810dcc10f755f4be03088c877513c54360b0b9e47552edc60721779cb94c1',
};
function hydrogen(receipt) {
 const {sha256:sourceSHA256,bytes:byteBudget,assets:sources,isotope:key,samples,mass,label,revision,percent,poster}=receipt;
 const id='hydrogen-'+mass, tritium=mass===3;
 const neutrons=['neutron','neutron2'].slice(0,mass-1);
 const bohrNeutrons=['schematicNeutron','schematicNeutron2'].slice(0,mass-1);
 const contents=['one proton and no neutrons','one proton and one neutron','one proton and two neutrons'][mass-1];
 const approvedForWebsite=sourceSHA256===releases[mass];
 return {
  id,label,structures:[{id,label}],sourceSHA256,byteBudget,preserveMaterials:true,
  deliveryScope:'nas-public-website',deliveryApproved:approvedForWebsite,publicationApproved:approvedForWebsite,
  thumbnailURL:'/studio/anatomy/library-thumbnails/'+id+'-'+poster+'.webp',
  deliveryURL:'/studio/anatomy/nas/'+id+'-'+sourceSHA256.slice(0,16)+'.glb',bytes:byteBudget,rights:{publicWebsiteUseAuthorized:approvedForWebsite},
  taxonomy:{collection:'molecules',subcollection:'Atoms',scale:'atomic',systems:[],biologicalGroups:[]},
  studioInfo:{subtitle:'Neutral '+['hydrogen','deuterium','tritium'][mass-1]+' · 1s¹',
   description:'The nucleus contains '+contents+'. The neutral atom has one electron.',
   view:'Hydrogen-'+mass+' · Four representations',sources:[{label:'NIST · Representative composition',href:nist},{label:'CIAAW · Natural variation and stability',href:ciaaw},
    {label:'OpenStax · The hydrogen atom',href:'https://openstax.org/books/university-physics-volume-3/pages/8-1-the-hydrogen-atom'}]},
  viewProfile:{openingFrame:{width:4,height:4,fov:26,up:[0,1,0]},openingDirection:[0,0,1],
   minDistance:4.6,atomicViews:{field:'hydrogen-1s',revision,initial:'rho',sources,samples,sourceSHA256,
    atom:{element:'Hydrogen',symbol:'H',mass,number:1,charge:0,key,status:tritium?'Radioactive':'Stable',statusSource:ciaaw,
     ...(tritium?{traceSource:ciaaw}:{percent}),
     composition:{kind:'terrestrial',defaultMass:1,source:nist}},
    layers:{
     rho:{label:'Electron Cloud',names:['samples'],note:'Brightness shows projected 1s density. The 48,000 dots sample possible positions of the same electron. The cloud has no sharp edge.'},
     iso90:{label:'Probability Surface',names:['boundary','section176','section240'],note:'In the fixed-nucleus model, a sphere of radius 140.82 pm encloses 90% of the probability. The cutaway shares the cloud’s scale. Yellow shows higher density, purple lower.'},
     bohr:{label:'Bohr Model',stationary:mass>1,names:['schematicProton',...bohrNeutrons,'electron'],
      note:'The teal marker represents one electron. Its position is fixed for comparison. An electron in the 1s state has no defined path.'},
     nucleus:{label:'Nucleus',names:['proton',...neutrons],
      note:'Hydrogen-'+mass+' has '+contents+'. The nucleus is magnified separately. Marker sizes and spacing are illustrative.'}
    }
   }}
 };
}

export const HYDROGEN_ONE=Object.freeze(hydrogen({
  mass:1,label:'Hydrogen-1 (¹H) · Protium',revision:'v02',percent:99.9885,poster:'1f2d7cf63bfe8b7e',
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

export const HYDROGEN_TWO=Object.freeze(hydrogen({
  mass:2,label:'Hydrogen-2 (²H) · Deuterium',revision:'v01',percent:0.0115,poster:'5c2dff8257ecc861',
  isotope:'NAS.ATOM.Z001.A002.q0',
  sha256:'7f2612c5f4afbe0fcaf4d1ea9ce1ce3806181cd002b7cc331fb1671ebba43346',
  bytes:2901096,
  samples:48000,
  assets:{
    "NAS.ATOM.Z001.A002.q0.rho.v01": "a7102b13ff0b463b1d7e0e04a6732fec658dedbc851f6c0c0e5f42e4528abe86",
    "NAS.ATOM.Z001.A002.q0.iso90.v01": "59be411f0f46bea692d4e02bea351cfc0f74100753fabcaa299bba509d0410ae",
    "NAS.ATOM.Z001.A002.q0.bohr.v01": "cc2ae2186e526660e13515282e47aa93efc81beb5735a6a0ad35a3095886b87c",
    "NAS.ATOM.Z001.A002.q0.nucleus.v01": "286496d225372728a263ab2142dfb538b9fa15b1dd2d1ac6bea84abb6aaa235b"
  }
}));

export const HYDROGEN_THREE=Object.freeze(hydrogen({
  mass:3,label:'Hydrogen-3 (³H) · Tritium',revision:'v01',poster:'17b7c79015dab0b8',
  isotope:'NAS.ATOM.Z001.A003.q0',
  sha256:'faf810dcc10f755f4be03088c877513c54360b0b9e47552edc60721779cb94c1',
  bytes:2901640,
  samples:48000,
  assets:{
    "NAS.ATOM.Z001.A003.q0.rho.v01": "842b5fdfc690435025769feb845223d9cac127b29a463632ce24d204a9e3cd8b",
    "NAS.ATOM.Z001.A003.q0.iso90.v01": "276bc48232802864fca768b0d46df6dac47d0647b6949d5f9ef852f806f7f02f",
    "NAS.ATOM.Z001.A003.q0.bohr.v01": "2922f373f6155ac049aca59063d5d84ca681dbb9774f9d7d25adcf317124e136",
    "NAS.ATOM.Z001.A003.q0.nucleus.v01": "959edc754d16a6aa5a634d346a4bcc99c52b311105aae5c870f7583a529a50b8"
  }
}));
