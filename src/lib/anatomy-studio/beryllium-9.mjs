const nist='https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=4&isotype=all';
const ciaaw='https://www.ciaaw.org/beryllium.htm';
const orbital='https://doi.org/10.1006/adnd.1993.1003';
const sourceSHA256='2d0c57fb02926c0462a1d6ea80fb89cbc330d15cd72ac5b4ca8efd7d874d1d9e';
const id='beryllium-9',label='Beryllium-9 (⁹Be)',bytes=3703856;
const nucleons=['protonA','protonB','protonC','protonD','neutronA','neutronB','neutronC','neutronD','neutronE'];

export const BERYLLIUM_NINE=Object.freeze({
 id,label,structures:[{id,label}],sourceSHA256,bytes,byteBudget:bytes,preserveMaterials:true,
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:{publicWebsiteUseAuthorized:true},
 thumbnailURL:'/studio/anatomy/library-thumbnails/beryllium-9-d8a82d52d590dab0.webp',
 deliveryURL:'/studio/anatomy/nas/beryllium-9-'+sourceSHA256.slice(0,16)+'.glb',
 taxonomy:{collection:'molecules',subcollection:'Atoms',scale:'atomic',systems:[],biologicalGroups:[]},
 studioInfo:{
  subtitle:'Neutral beryllium · 1s² 2s²',
  description:'Compare the two core electrons with the two valence electrons in neutral beryllium-9. Explore the four protons and five neutrons in its nucleus.',
  view:'Beryllium-9 · Four representations',
  sources:[{label:'NIST · Isotopic composition',href:nist},{label:'CIAAW · Beryllium',href:ciaaw},
   {label:'Bunge et al. · Hartree–Fock orbitals',href:orbital}]
 },
 viewProfile:{
  openingFrame:{width:4,height:4,fov:26,up:[0,1,0]},openingDirection:[0,0,1],minDistance:3.4,
  atomicViews:{
   field:'beryllium-1s2-2s2',revision:'v01',initial:'rho',samples:131072,sourceSHA256,
   atom:{element:'Beryllium',symbol:'Be',mass:9,number:4,charge:0,key:'NAS.ATOM.Z004.A009.q0',
    status:'Stable',statusSource:ciaaw,percent:100,composition:{kind:'terrestrial',defaultMass:9,source:nist,onlyStable:true}},
   layers:{
    rho:{label:'Electron Cloud',names:['samples'],
     note:'Two electrons occupy the compact 1s orbital and two occupy the more diffuse 2s orbital. The 131,072 dots sample possible electron positions.',
     bandNotes:{
      core:'The two 1s electrons form the core. Their radial probability peaks about 14 pm from the nucleus.',
      outer:'The two 2s electrons have a radial probability peak near 109 pm. At about 31 pm their contribution falls to zero, while the 1s core still contributes density.'
     }},
    iso90:{label:'Probability Surface',names:['boundary','section'],
     note:'The sphere encloses 90% of the total electron density at 186.70 pm. Nearly all of the 1s contribution and about 80% of the 2s contribution lie inside.'},
    bohr:{label:'Bohr Model',stationary:true,
     names:[...nucleons.map(name=>'schematic-'+name),'electronA','electronB','electronC','electronD'],
     note:'Two inner and two outer teal markers show how the four electrons fill the two shells. The positions are illustrative. Electrons have no fixed paths.'},
    nucleus:{label:'Nucleus',names:nucleons,
     note:'The magnified nucleus contains four amber protons and five silver neutrons. Their marker sizes and positions are illustrative.'}
   }
  }
 }
});
