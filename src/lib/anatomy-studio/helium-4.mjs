const nist='https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=He&ascii=ascii';
const ciaaw='https://ciaaw.org/helium.htm';
const orbital='https://doi.org/10.1006/adnd.1993.1003';

function helium({mass,label,sourceSHA256,bytes,percent,key}){
 const id='helium-'+mass;
 const count=mass===3?'one neutron':'two neutrons';
 const neutrons=mass===3?['neutronA']:['neutronA','neutronB'];
 return Object.freeze({
 id,label,structures:[{id,label}],sourceSHA256,bytes,byteBudget:bytes,preserveMaterials:true,
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:{publicWebsiteUseAuthorized:true},
 thumbnailURL:'/studio/anatomy/library-thumbnails/'+id+'-c73db2dea8943f4a.webp',
 deliveryURL:'/studio/anatomy/nas/'+id+'-'+sourceSHA256.slice(0,16)+'.glb',
 taxonomy:{collection:'molecules',subcollection:'Atoms',scale:'atomic',systems:[],biologicalGroups:[]},
 studioInfo:{
  subtitle:'Neutral helium · 1s²',
  description:'Explore the two electrons of neutral '+id+' and the two protons and '+count+' in its nucleus.',
  view:'Helium-'+mass+' · Four representations',
  sources:[{label:'NIST · Representative composition',href:nist},{label:'CIAAW · Natural variation',href:ciaaw},
   {label:'Bunge et al. · Hartree–Fock orbitals',href:orbital}]
 },
 viewProfile:{
  openingFrame:{width:3,height:3,fov:26,up:[0,1,0]},openingDirection:[0,0,1],minDistance:3.4,
  atomicViews:{
   field:'helium-1s2',revision:'v01',initial:'rho',samples:65536,sourceSHA256,
   atom:{element:'Helium',symbol:'He',mass,number:2,charge:0,key,
    status:'Stable',statusSource:ciaaw,percent,composition:{kind:'terrestrial',defaultMass:4,source:nist}},
   layers:{
    rho:{label:'Electron Cloud',names:['samples'],
     note:'The 65,536 dots sample where you might find one of the two electrons. Both occupy the same 1s orbital with opposite spins.'},
    iso90:{label:'Probability Surface',names:['boundary','section'],
     note:'In this Hartree–Fock model, the sphere has a radius of 89.4 pm. Each electron has a 90% chance of being inside. The slice shows how density changes with distance from the nucleus.'},
    bohr:{label:'Bohr Model',stationary:true,
     names:['schematic-protonA','schematic-protonB',...neutrons.map(name=>'schematic-'+name),'electronA','electronB'],
     note:'The two teal markers represent electrons. Their positions are illustrative. Electrons in the 1s orbital have no defined paths.'},
    nucleus:{label:'Nucleus',names:['protonA','protonB',...neutrons],
     note:'The magnified nucleus contains two amber protons and '+(mass===3?'one silver neutron':'two silver neutrons')+'. The marker sizes and positions are illustrative.'}
   }
  }
 }
});
}

// Both samples use the same electronic distribution in the fixed-nucleus model.
export const HELIUM_FOUR=helium({
 mass:4,label:'Helium-4 (⁴He)',key:'NAS.ATOM.Z002.A004.q0',percent:99.999866,bytes:2442976,
 sourceSHA256:'96e9e8da1d46d9261ea51f5fcb25706efe6c776d9c6a4cc0d8a323a05de3c0ad'
});
export const HELIUM_THREE=helium({
 mass:3,label:'Helium-3 (³He)',key:'NAS.ATOM.Z002.A003.q0',percent:0.000134,bytes:2443336,
 sourceSHA256:'44c918bec01d0385eef3cece51db1794631e45b06ad2ebffe88b7d6d14e0420f'
});
