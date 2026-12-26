const nist='https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=7&isotype=all';
const ciaaw='https://ciaaw.org/nitrogen.htm';
const orbital='https://doi.org/10.1006/adnd.1993.1003';
const sourceSHA256='97db97b2b96d8e73d0b7fb34e8f7cecec97d26100d901bed36ae3e9b3d0a9555';
const id='nitrogen-14',label='Nitrogen-14 (¹⁴N)',bytes=4899568;
const nucleons=['protonA','protonB','protonC','protonD','protonE','protonF','protonG','neutronA','neutronB','neutronC','neutronD','neutronE','neutronF','neutronG'];

export const NITROGEN_FOURTEEN=Object.freeze({
 id,label,structures:[{id,label}],sourceSHA256,bytes,byteBudget:bytes,preserveMaterials:true,
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:{publicWebsiteUseAuthorized:true},
 thumbnailURL:'/studio/anatomy/library-thumbnails/nitrogen-14-33948425683fb274.webp',
 deliveryURL:'/studio/anatomy/nas/nitrogen-14-'+sourceSHA256.slice(0,16)+'.glb',
 taxonomy:{collection:'molecules',subcollection:'Atoms',scale:'atomic',systems:[],biologicalGroups:[]},
 studioInfo:{
  subtitle:'Neutral nitrogen · 1s² 2s² 2p³',
  description:'Explore the seven protons and seven neutrons in nitrogen-14. Compare the compact 1s core with the five valence electrons in 2s and 2p.',
  view:'Nitrogen-14 · Four representations',
  sources:[{label:'NIST · Isotopic composition',href:nist},{label:'CIAAW · Nitrogen',href:ciaaw},
   {label:'Bunge et al. · Hartree–Fock orbitals',href:orbital}]
 },
 viewProfile:{
  openingFrame:{width:4,height:4,fov:26,up:[0,1,0]},openingDirection:[0,0,1],minDistance:3.4,
  atomicViews:{
   nucleusFrame:{height:9.12,yaw:0,pitch:0},
   field:'nitrogen-1s2-2s2-2p3',revision:'v01',initial:'rho',samples:229376,sourceSHA256,
   atom:{element:'Nitrogen',symbol:'N',mass:14,number:7,charge:0,key:'NAS.ATOM.Z007.A014.q0',
    status:'Stable',statusSource:ciaaw,percent:99.636,composition:{kind:'terrestrial',defaultMass:14,source:nist,range:[99.578,99.663],rangeSource:ciaaw}},
   valenceLabel:'2s + 2p · Valence',
   orbitalNote:'The fixed-nucleus Hartree–Fock model averages the 2p contribution over all orientations. Core and valence share the same scale. Brightness shows projected electron density.',
   layers:{
    rho:{label:'Electron Cloud',names:['samples'],
     note:'Two electrons form the 1s core. Five valence electrons occupy 2s and 2p. The 229,376 dots sample possible electron positions.',
     bandNotes:{
      core:'Two electrons occupy 1s. Their radial probability peaks about 7.9 pm from the nucleus.',
      outer:'Two electrons occupy 2s and three occupy 2p. At about 16.85 pm the 2s contribution falls to zero while the 2p contribution continues.'
     }},
    iso90:{label:'Probability Surface',names:['boundary','section'],
     note:'A sphere of radius 110.98 pm encloses 90% of the modeled electron density. The cutaway shows how the density changes toward the center.'},
    bohr:{label:'Bohr Model',stationary:true,
     names:[...nucleons.map(name=>'schematic-'+name),'electronA','electronB','electronC','electronD','electronE','electronF','electronG'],
     note:'Two inner and five outer teal markers show the shell populations. Their positions are illustrative. Electrons have no fixed paths.'},
    nucleus:{label:'Nucleus',names:nucleons,
     note:'The magnified nucleus contains seven amber protons and seven silver neutrons. Their marker sizes and positions are illustrative.'}
   }
  }
 }
});
