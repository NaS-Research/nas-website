const id='helium-4', label='Helium-4 (⁴He)';
const sourceSHA256='96e9e8da1d46d9261ea51f5fcb25706efe6c776d9c6a4cc0d8a323a05de3c0ad';
const bytes=2442976;
const nist='https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=He&ascii=ascii';
const ciaaw='https://ciaaw.org/helium.htm';
const orbital='https://doi.org/10.1006/adnd.1993.1003';

export const HELIUM_FOUR=Object.freeze({
 id,label,structures:[{id,label}],sourceSHA256,bytes,byteBudget:bytes,preserveMaterials:true,
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:{publicWebsiteUseAuthorized:true},
 thumbnailURL:'/studio/anatomy/library-thumbnails/helium-4-c73db2dea8943f4a.webp',
 deliveryURL:'/studio/anatomy/nas/helium-4-'+sourceSHA256.slice(0,16)+'.glb',
 taxonomy:{collection:'molecules',subcollection:'Atoms',scale:'atomic',systems:[],biologicalGroups:[]},
 studioInfo:{
  subtitle:'Neutral helium · 1s²',
  description:'Explore the two electrons of neutral helium-4 and the two protons and two neutrons in its nucleus.',
  view:'Helium-4 · Four representations',
  sources:[{label:'NIST · Representative composition',href:nist},{label:'CIAAW · Natural variation',href:ciaaw},
   {label:'Bunge et al. · Hartree–Fock orbitals',href:orbital}]
 },
 viewProfile:{
  openingFrame:{width:3,height:3,fov:26,up:[0,1,0]},openingDirection:[0,0,1],minDistance:3.4,
  atomicViews:{
   field:'helium-1s2',revision:'v01',initial:'rho',samples:65536,sourceSHA256,
   atom:{element:'Helium',symbol:'He',mass:4,number:2,charge:0,key:'NAS.ATOM.Z002.A004.q0',
    status:'Stable',statusSource:ciaaw,percent:99.999866,composition:{kind:'terrestrial',defaultMass:4,source:nist}},
   layers:{
    rho:{label:'Electron Cloud',names:['samples'],
     note:'The 65,536 dots sample where you might find one of the two electrons. Both occupy the same 1s orbital with opposite spins.'},
    iso90:{label:'Probability Surface',names:['boundary','section'],
     note:'In this Hartree–Fock model, the sphere has a radius of 89.4 pm. Each electron has a 90% chance of being inside. The slice shows how density changes with distance from the nucleus.'},
    bohr:{label:'Bohr Model',stationary:true,
     names:['schematic-protonA','schematic-protonB','schematic-neutronA','schematic-neutronB','electronA','electronB'],
     note:'The two teal markers represent electrons. Their positions are illustrative. Electrons in the 1s orbital have no defined paths.'},
    nucleus:{label:'Nucleus',names:['protonA','protonB','neutronA','neutronB'],
     note:'The magnified nucleus contains two amber protons and two silver neutrons. The marker sizes and positions are illustrative.'}
   }
  }
 }
});
