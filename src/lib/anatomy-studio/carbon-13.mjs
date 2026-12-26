const nist='https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=6&isotype=all';
const ciaaw='https://ciaaw.org/carbon.htm';
const orbital='https://doi.org/10.1006/adnd.1993.1003';
const sourceSHA256='6754a3992cc0623eb91ad9cb5df41b39952b9c12d96fe7ad2abb1adfb6baf691';
const id='carbon-13',label='Carbon-13 (¹³C)',bytes=4501156;
const nucleons=['protonA','protonB','protonC','protonD','protonE','protonF','neutronA','neutronB','neutronC','neutronD','neutronE','neutronF','neutronG'];

export const CARBON_THIRTEEN=Object.freeze({
 id,label,structures:[{id,label}],sourceSHA256,bytes,byteBudget:bytes,preserveMaterials:true,
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:{publicWebsiteUseAuthorized:true},
 thumbnailURL:'/studio/anatomy/library-thumbnails/carbon-13-66dd7ffbc9899e47.webp',
 deliveryURL:'/studio/anatomy/nas/carbon-13-'+sourceSHA256.slice(0,16)+'.glb',
 taxonomy:{collection:'molecules',subcollection:'Atoms',scale:'atomic',systems:[],biologicalGroups:[]},
 studioInfo:{
  subtitle:'Neutral carbon · 1s² 2s² 2p²',
  description:'Explore the six protons and seven neutrons in carbon-13. Compare the compact 1s core with the four valence electrons in 2s and 2p.',
  view:'Carbon-13 · Four representations',
  sources:[{label:'NIST · Isotopic composition',href:nist},{label:'CIAAW · Carbon',href:ciaaw},
   {label:'Bunge et al. · Hartree–Fock orbitals',href:orbital}]
 },
 viewProfile:{
  openingFrame:{width:4,height:4,fov:26,up:[0,1,0]},openingDirection:[0,0,1],minDistance:3.4,
  atomicViews:{
   // The v01b presentation retains the original v01 GLB root keys.
   nucleusFrame:{height:7.5,yaw:-.036,pitch:.035},
   field:'carbon-1s2-2s2-2p2',revision:'v01',initial:'rho',samples:196608,sourceSHA256,
   atom:{element:'Carbon',symbol:'C',mass:13,number:6,charge:0,key:'NAS.ATOM.Z006.A013.q0',
    status:'Stable',statusSource:ciaaw,percent:1.07,composition:{kind:'terrestrial',defaultMass:12,source:nist,range:[0.96,1.16],rangeSource:ciaaw}},
   valenceLabel:'2s + 2p · Valence',
   orbitalNote:'The fixed-nucleus Hartree–Fock model averages the 2p contribution over all orientations. Core and valence share the same scale. Brightness shows projected electron density.',
   layers:{
    rho:{label:'Electron Cloud',names:['samples'],
     note:'Two electrons form the 1s core. Four valence electrons occupy 2s and 2p. The 196,608 dots sample possible electron positions.',
     bandNotes:{
      core:'Two electrons occupy 1s. Their radial probability peaks about 9.2 pm from the nucleus.',
      outer:'Two electrons occupy 2s and two occupy 2p. At about 19.9 pm the 2s contribution falls to zero while the 2p contribution continues.'
     }},
    iso90:{label:'Probability Surface',names:['boundary','section'],
     note:'A sphere of radius 129.467 pm encloses 90% of the modeled electron density. The cutaway shows how the density changes toward the center.'},
    bohr:{label:'Bohr Model',stationary:true,
     names:[...nucleons.map(name=>'schematic-'+name),'electronA','electronB','electronC','electronD','electronE','electronF'],
     note:'Two inner and four outer teal markers show the shell populations. Their positions are illustrative. Electrons have no fixed paths.'},
    nucleus:{label:'Nucleus',names:nucleons,
     note:'Count six amber protons and seven silver neutrons. Carbon-13 has one more neutron than carbon-12. The nucleus is magnified and the markers are illustrative.'}
   }
  }
 }
});
