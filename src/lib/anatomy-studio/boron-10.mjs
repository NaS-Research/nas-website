const nist='https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=5&isotype=all';
const ciaaw='https://ciaaw.org/boron.htm';
const orbital='https://doi.org/10.1006/adnd.1993.1003';
const sourceSHA256='c4d4985ba77607ae85ed719f03406b4fc39341e1fcc0fb8badfc2626da8af73b';
const id='boron-10',label='Boron-10 (¹⁰B)',bytes=4102476;
const nucleons=['protonA','protonB','protonC','protonD','protonE','neutronA','neutronB','neutronC','neutronD','neutronE'];

export const BORON_TEN=Object.freeze({
 id,label,structures:[{id,label}],sourceSHA256,bytes,byteBudget:bytes,preserveMaterials:true,
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:{publicWebsiteUseAuthorized:true},
 thumbnailURL:'/studio/anatomy/library-thumbnails/boron-10-8988e1b4dd7a778d.webp',
 deliveryURL:'/studio/anatomy/nas/boron-10-'+sourceSHA256.slice(0,16)+'.glb',
 taxonomy:{collection:'molecules',subcollection:'Atoms',scale:'atomic',systems:[],biologicalGroups:[]},
 studioInfo:{
  subtitle:'Neutral boron · 1s² 2s² 2p¹',
  description:'Compare the two core electrons with the three valence electrons in neutral boron-10. Explore the five protons and five neutrons in its nucleus.',
  view:'Boron-10 · Four representations',
  sources:[{label:'NIST · Isotopic composition',href:nist},{label:'CIAAW · Boron',href:ciaaw},
   {label:'Bunge et al. · Hartree–Fock orbitals',href:orbital}]
 },
 viewProfile:{
  openingFrame:{width:4,height:4,fov:26,up:[0,1,0]},openingDirection:[0,0,1],minDistance:3.4,
  atomicViews:{
   field:'boron-1s2-2s2-2p1',revision:'v01',initial:'rho',samples:163840,sourceSHA256,
   atom:{element:'Boron',symbol:'B',mass:10,number:5,charge:0,key:'NAS.ATOM.Z005.A010.q0',
    status:'Stable',statusSource:ciaaw,percent:19.9,composition:{kind:'terrestrial',defaultMass:11,source:nist,range:[18.9,20.4],rangeSource:ciaaw}},
   valenceLabel:'2s + 2p · Valence',
   orbitalNote:'The fixed-nucleus Hartree–Fock model averages the 2p contribution over all orientations. Core and valence share the same scale. Brightness shows projected electron density.',
   layers:{
    rho:{label:'Electron Cloud',names:['samples'],
     note:'Two core electrons occupy 1s. The three valence electrons occupy 2s and 2p. The 163,840 dots sample possible electron positions.',
     bandNotes:{
      core:'The two 1s electrons form a compact core. Their radial probability peaks about 11 pm from the nucleus.',
      outer:'Two electrons occupy 2s and one occupies 2p. At about 24.3 pm the 2s density falls to zero, while the 2p density continues.'
     }},
    iso90:{label:'Probability Surface',names:['boundary','section'],
     note:'A sphere of radius 154.609 pm encloses 90% of the modeled electron density. The cutaway shows how the density changes toward the center.'},
    bohr:{label:'Bohr Model',stationary:true,
     names:[...nucleons.map(name=>'schematic-'+name),'electronA','electronB','electronC','electronD','electronE'],
     note:'Two inner and three outer teal markers show the shell populations. Their positions are illustrative. Electrons have no fixed paths.'},
    nucleus:{label:'Nucleus',names:nucleons,
     note:'Count five amber protons and five silver neutrons. Boron-11 has one additional neutron. The nucleus is magnified and particle sizes are illustrative.'}
   }
  }
 }
});
