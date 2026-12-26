const nist='https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=Li&ascii=ascii';
const ciaaw='https://ciaaw.org/lithium.htm';
const orbital='https://doi.org/10.1006/adnd.1993.1003';

// The reviewed isotopes share a fixed-nucleus electronic model and poster.
function lithium({mass,label,sourceSHA256,bytes,percent,key}){
 const id='lithium-'+mass;
 const count=mass===6?'three':'four';
 const nucleons=['protonA','protonB','protonC','neutronA','neutronB','neutronC','neutronD'].slice(0,mass);
 return Object.freeze({
 id,label,structures:[{id,label}],sourceSHA256,bytes,byteBudget:bytes,preserveMaterials:true,
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:{publicWebsiteUseAuthorized:true},
 thumbnailURL:'/studio/anatomy/library-thumbnails/'+id+'-bcd9c41d8d27d78e.webp',
 deliveryURL:'/studio/anatomy/nas/'+id+'-'+sourceSHA256.slice(0,16)+'.glb',
 taxonomy:{collection:'molecules',subcollection:'Atoms',scale:'atomic',systems:[],biologicalGroups:[]},
 studioInfo:{
  subtitle:'Neutral lithium · 1s² 2s¹',
  description:'Compare the compact 1s core and the more diffuse 2s valence electron in neutral '+id+'. Explore the three protons and '+count+' neutrons in its nucleus.',
  view:'Lithium-'+mass+' · Four representations',
  sources:[{label:'NIST · Representative composition',href:nist},{label:'CIAAW · Natural variation',href:ciaaw},
   {label:'Bunge et al. · Hartree–Fock orbitals',href:orbital}]
 },
 viewProfile:{
  openingFrame:{width:4,height:4,fov:26,up:[0,1,0]},openingDirection:[0,0,1],minDistance:3.4,
  atomicViews:{
   field:'lithium-1s2-2s1',revision:'v01',initial:'rho',samples:98304,sourceSHA256,
   atom:{element:'Lithium',symbol:'Li',mass,number:3,charge:0,key,
    status:'Stable',statusSource:ciaaw,percent,composition:{kind:'terrestrial',defaultMass:7,source:nist}},
   layers:{
    rho:{label:'Electron Cloud',names:['samples'],
     note:'Two electrons occupy the compact 1s orbital. The third occupies the more diffuse 2s orbital. The 98,304 dots sample possible electron positions.'},
    iso90:{label:'Probability Surface',names:['boundary','section'],
     note:'The sphere encloses 90% of the total electron density at a radius of 238.86 pm in this model. Nearly all the 1s density and about 70% of the 2s density lie inside.'},
    bohr:{label:'Bohr Model',stationary:true,
     names:[...nucleons.map(name=>'schematic-'+name),'electronA','electronB','electronC'],
     note:'The two inner teal markers represent the 1s electrons. The outer marker represents the 2s electron. These positions illustrate shell occupancy. Electrons have no fixed paths.'},
    nucleus:{label:'Nucleus',names:nucleons,
     note:'The magnified nucleus contains three amber protons and '+count+' silver neutrons. Their marker sizes and positions are illustrative.'}
   }
  }
 }
});
}

export const LITHIUM_SEVEN=lithium({
 mass:7,label:'Lithium-7 (⁷Li)',key:'NAS.ATOM.Z003.A007.q0',percent:92.41,bytes:3305004,
 sourceSHA256:'3baaff8c95eea1baa9536bd6f59d6068d6f889278e0dc817822fc5b652ee5a0c'
});
export const LITHIUM_SIX=lithium({
 mass:6,label:'Lithium-6 (⁶Li)',key:'NAS.ATOM.Z003.A006.q0',percent:7.59,bytes:3305348,
 sourceSHA256:'ac97386dfea8513b3e2da49d5af6f65e8569fc31f163cbb4d89bf1cd538b5ba0'
});
