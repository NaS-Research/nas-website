import {SILICON_TO_CALCIUM} from './silicon-to-calcium.mjs';
import {CALCIUM_TO_CHROMIUM} from './calcium-to-chromium.mjs';
import {CHROMIUM_TO_COPPER} from './chromium-to-copper.mjs';
import {ZINC_TO_YTTRIUM} from './zinc-to-yttrium.mjs';
import {ZIRCONIUM_TO_RUTHENIUM} from './zirconium-to-ruthenium.mjs';
import {RUTHENIUM_TO_CADMIUM} from './ruthenium-to-cadmium.mjs';
import {markers} from './atomic-markers.mjs';

// Only reviewed neutral isotopes. Each entry pins its web asset, opening frame,
// NIST representative fraction and (where available) CIAAW terrestrial range.
const isotopes=[
 {id:'nitrogen-15',label:'Nitrogen-15 (¹⁵N)',element:'Nitrogen',symbol:'N',number:7,mass:15,key:'NAS.ATOM.Z007.A015.q0',
  field:'nitrogen-1s2-2s2-2p3', config:'1s² 2s² 2p³', percent:0.364, range:[0.337, 0.422], neutralMass:'15.000108899', height:9.12, radius:110.98, defaultMass:14,
  sourceSHA256:'8f47982ab0b0e126c3047ebac7a0f716f228464d482a38fe4bd76581dab6e3e6', bytes:4899836, poster:'33948425683fb274',
  nist:'https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=7&isotype=all', ciaaw:'https://ciaaw.org/nitrogen.htm', stateSource:'https://physics.nist.gov/PhysRefData/Handbook/Tables/nitrogentable1.htm'},
 {id:'oxygen-16',label:'Oxygen-16 (¹⁶O)',element:'Oxygen',symbol:'O',number:8,mass:16,key:'NAS.ATOM.Z008.A016.q0',
  field:'oxygen-1s2-2s2-2p4', config:'1s² 2s² 2p⁴', percent:99.757, range:[99.738, 99.776], neutralMass:'15.994914619', height:9.12, radius:99.08, defaultMass:16,
  sourceSHA256:'30d452d33393aee58600e051c065563e36cd4af407032ffc65cd07fbc0a7c02a', bytes:5298116, poster:'2efaaf2e80a020b4',
  nist:'https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=8&isotype=all', ciaaw:'https://ciaaw.org/oxygen.htm', stateSource:'https://physics.nist.gov/PhysRefData/Handbook/Tables/oxygentable1.htm'},
 {id:'oxygen-18',label:'Oxygen-18 (¹⁸O)',element:'Oxygen',symbol:'O',number:8,mass:18,key:'NAS.ATOM.Z008.A018.q0',
  field:'oxygen-1s2-2s2-2p4', config:'1s² 2s² 2p⁴', percent:0.205, range:[0.187, 0.222], neutralMass:'17.999159613', height:9.12, radius:99.08, defaultMass:16,
  sourceSHA256:'9dd56bdcfcb0990c5a46ab5267b9f8514bf33a61404f90a1acd74f6d7863ba71', bytes:5298644, poster:'2efaaf2e80a020b4',
  nist:'https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=8&isotype=all', ciaaw:'https://ciaaw.org/oxygen.htm', stateSource:'https://physics.nist.gov/PhysRefData/Handbook/Tables/oxygentable1.htm'},
 {id:'oxygen-17',label:'Oxygen-17 (¹⁷O)',element:'Oxygen',symbol:'O',number:8,mass:17,key:'NAS.ATOM.Z008.A017.q0',
  field:'oxygen-1s2-2s2-2p4', config:'1s² 2s² 2p⁴', percent:0.038, range:[0.0367, 0.04], neutralMass:'16.999131757', height:9.12, radius:99.08, defaultMass:16,
  sourceSHA256:'d60618fc16311e99325a8b32dab661b78501b055bd67460bf2a1e3d18722c88b', bytes:5298416, poster:'2efaaf2e80a020b4',
  nist:'https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=8&isotype=all', ciaaw:'https://ciaaw.org/oxygen.htm', stateSource:'https://physics.nist.gov/PhysRefData/Handbook/Tables/oxygentable1.htm'},
 {id:'fluorine-19',label:'Fluorine-19 (¹⁹F)',element:'Fluorine',symbol:'F',number:9,mass:19,key:'NAS.ATOM.Z009.A019.q0',
  field:'fluorine-1s2-2s2-2p5', config:'1s² 2s² 2p⁵', percent:100.0, neutralMass:'18.998403162', height:9.64, radius:88.96, defaultMass:19,
  sourceSHA256:'77002eeab3e3afe355cda64f4dccf6b2912cff27f82a7061e915e11cfef5c94f', bytes:5696932, poster:'8c8978b705a596e6',
  nist:'https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=F', ciaaw:'https://ciaaw.org/fluorine.htm', stateSource:'https://physics.nist.gov/cgi-bin/Elements/elInfo.pl?element=9'},
 {id:'neon-20',label:'Neon-20 (²⁰Ne)',element:'Neon',symbol:'Ne',number:10,mass:20,key:'NAS.ATOM.Z010.A020.q0',
  field:'neon-1s2-2s2-2p6', config:'1s² 2s² 2p⁶', percent:90.48, neutralMass:'19.99244018', height:10.72, radius:80.45, defaultMass:20,
  sourceSHA256:'5f6522232e0a799fbdf9e663be36f2d30fe86e891abeca21a07a15215f33da0c', bytes:6095248, poster:'475fa6a2b81f7423',
  nist:'https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=Ne', ciaaw:'https://ciaaw.org/neon.htm', stateSource:'https://physics.nist.gov/cgi-bin/Elements/elInfo.pl?element=10'},
 {id:'neon-22',label:'Neon-22 (²²Ne)',element:'Neon',symbol:'Ne',number:10,mass:22,key:'NAS.ATOM.Z010.A022.q0',
  field:'neon-1s2-2s2-2p6', config:'1s² 2s² 2p⁶', percent:9.25, neutralMass:'21.9913851', height:10.72, radius:80.45, defaultMass:20,
  sourceSHA256:'7c14e829b4a465bab7a02b529f1bca51130c08980ee66eafdd4404cc37889f53', bytes:6095772, poster:'475fa6a2b81f7423',
  nist:'https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=Ne', ciaaw:'https://ciaaw.org/neon.htm', stateSource:'https://physics.nist.gov/cgi-bin/Elements/elInfo.pl?element=10'},
 {id:'neon-21',label:'Neon-21 (²¹Ne)',element:'Neon',symbol:'Ne',number:10,mass:21,key:'NAS.ATOM.Z010.A021.q0',
  field:'neon-1s2-2s2-2p6', config:'1s² 2s² 2p⁶', percent:0.27, neutralMass:'20.9938467', height:10.72, radius:80.45, defaultMass:20,
  sourceSHA256:'7b0b671df3261a1e204a9172b70c2746fee20f0d2e233469307c003fd7538640', bytes:6095508, poster:'475fa6a2b81f7423',
  nist:'https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=Ne', ciaaw:'https://ciaaw.org/neon.htm', stateSource:'https://physics.nist.gov/cgi-bin/Elements/elInfo.pl?element=10'},
 {id:'sodium-23',label:'Sodium-23 (²³Na)',element:'Sodium',symbol:'Na',number:11,mass:23,key:'NAS.ATOM.Z011.A023.q0',
  field:'sodium-1s2-2s2-2p6-3s1', config:'1s² 2s² 2p⁶ 3s¹', percent:100.0, neutralMass:'22.98976928', height:10.72, radius:100.94, defaultMass:23,
  sourceSHA256:'05d69a040da63641d145853a25f27820e4f442a69a3bd31c2bf13629ec66d322', bytes:6494584, poster:'48405b7ea319ab48',
  nist:'https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=Na', ciaaw:'https://ciaaw.org/sodium.htm', stateSource:'https://physics.nist.gov/cgi-bin/Elements/elInfo.pl?element=11'},
 {id:'magnesium-24',label:'Magnesium-24 (²⁴Mg)',element:'Magnesium',symbol:'Mg',number:12,mass:24,key:'NAS.ATOM.Z012.A024.q0',
  field:'magnesium-1s2-2s2-2p6-3s2', config:'1s² 2s² 2p⁶ 3s²', percent:78.99, range:[78.88, 79.05], neutralMass:'23.98504170', height:10.72, radius:145.09, defaultMass:24,
  sourceSHA256:'a1fc0bfb30a106edd345faf4623137768e654b9e5b3ee7f59368ef05c7cf098c', bytes:6892924, poster:'53857e07f5c28c10',
  nist:'https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=Mg', ciaaw:'https://ciaaw.org/magnesium.htm', stateSource:'https://physics.nist.gov/cgi-bin/Elements/elInfo.pl?element=12'},
 {id:'magnesium-26',label:'Magnesium-26 (²⁶Mg)',element:'Magnesium',symbol:'Mg',number:12,mass:26,key:'NAS.ATOM.Z012.A026.q0',
  field:'magnesium-1s2-2s2-2p6-3s2', config:'1s² 2s² 2p⁶ 3s²', percent:11.01, range:[10.96, 11.09], neutralMass:'25.9825930', height:10.72, radius:145.09, defaultMass:24,
  sourceSHA256:'6032fcae6eb6f59ff46121d4f414c74894a44c98c23731a86251329cd4e0da15', bytes:6893444, poster:'53857e07f5c28c10',
  nist:'https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=Mg', ciaaw:'https://ciaaw.org/magnesium.htm', stateSource:'https://physics.nist.gov/cgi-bin/Elements/elInfo.pl?element=12'},
 {id:'magnesium-25',label:'Magnesium-25 (²⁵Mg)',element:'Magnesium',symbol:'Mg',number:12,mass:25,key:'NAS.ATOM.Z012.A025.q0',
  field:'magnesium-1s2-2s2-2p6-3s2', config:'1s² 2s² 2p⁶ 3s²', percent:10.0, range:[9.988, 10.034], neutralMass:'24.9858370', height:11.48, radius:145.09, defaultMass:24,
  sourceSHA256:'ce6ae9f27b053f761c578d9b85b1ede9684b13aa6cd8d52b2fc0c9fe93d8d4e1', bytes:6893184, poster:'53857e07f5c28c10',
  nist:'https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=Mg', ciaaw:'https://ciaaw.org/magnesium.htm', stateSource:'https://physics.nist.gov/cgi-bin/Elements/elInfo.pl?element=12'},
 {id:'aluminum-27',label:'Aluminum-27 (²⁷Al)',element:'Aluminum',symbol:'Al',number:13,mass:27,key:'NAS.ATOM.Z013.A027.q0',
  field:'aluminum-1s2-2s2-2p6-3s2-3p1', config:'1s² 2s² 2p⁶ 3s² 3p¹', percent:100.0, neutralMass:'26.9815384', height:10.359, radius:150.56, defaultMass:27,
  sourceSHA256:'b3d7c766b48db246c40638ebbc1dac6aa598f6f3fb0d74c7c162d97a00c56b9b', bytes:7292012, poster:'d23bda032a5d5fef',
  nist:'https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=Al', ciaaw:'https://ciaaw.org/aluminium.htm', stateSource:'https://physics.nist.gov/cgi-bin/Elements/elInfo.pl?element=13'},
 {id:'silicon-28',label:'Silicon-28 (²⁸Si)',element:'Silicon',symbol:'Si',number:14,mass:28,key:'NAS.ATOM.Z014.A028.q0',
  field:'silicon-1s2-2s2-2p6-3s2-3p2', config:'1s² 2s² 2p⁶ 3s² 3p²', percent:92.223, range:[92.191, 92.318], neutralMass:'27.976926535', height:11.393, radius:142.72, defaultMass:28,
  sourceSHA256:'c52b0bc002d2d30ff52842fc88f4fa079175aee75a6a0db1f89459fea66a8f48', bytes:7690328, poster:'cba54f690bed11eb',
  nist:'https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=Si', ciaaw:'https://ciaaw.org/silicon.htm', stateSource:'https://physics.nist.gov/cgi-bin/Elements/elInfo.pl?element=14'},
 {id:'silicon-29',label:'Silicon-29 (²⁹Si)',element:'Silicon',symbol:'Si',number:14,mass:29,key:'NAS.ATOM.Z014.A029.q0',
  field:'silicon-1s2-2s2-2p6-3s2-3p2', config:'1s² 2s² 2p⁶ 3s² 3p²', percent:4.685, range:[4.645, 4.699], neutralMass:'28.976494665', height:11.093, radius:142.72, defaultMass:28,
  sourceSHA256:'2d0615affb5d471c40035dbd1c4ceabf1b50e534ececacdfeaf932ba27f814b6', bytes:7690600, poster:'cba54f690bed11eb',
  nist:'https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=Si', ciaaw:'https://ciaaw.org/silicon.htm', stateSource:'https://physics.nist.gov/cgi-bin/Elements/elInfo.pl?element=14'},
];

const watchFor={
 Nitrogen:'Compare nitrogen-15 with nitrogen-14. The extra neutron changes the nucleus, while both neutral atoms have five valence electrons.',
 Oxygen:'Switch from the core to the valence cloud. Oxygen has two electrons in 2s and four in 2p. Compare the nuclei of the three oxygen isotopes.',
 Fluorine:'Compare the compact 1s core with the seven valence electrons. Five occupy 2p, one short of a filled subshell.',
 Neon:'The second shell is full. Its two 2s and six 2p electrons form the valence cloud in all three neon isotopes.',
 Sodium:'Switch from the ten core electrons to the single 3s electron. Much of its density extends beyond the surface enclosing 90% of the total density.',
 Magnesium:'Compare the two 3s electrons with the compact ten-electron core. Switching isotopes changes the neutron count while preserving this electron configuration.',
 Aluminum:'The third shell contains two 3s electrons and one 3p electron. Select Valence to see their combined density.',
 Silicon:'Compare the nuclei of silicon-28, silicon-29 and silicon-30. Each step adds a neutron. All three neutral atoms have two electrons in 3s and two in 3p.',
 Phosphorus:'Select Valence to see the third shell. Two electrons occupy 3s and three occupy 3p, one in each of the three p orbitals.',
 Sulfur:'Compare the four nuclei. Their neutron counts differ, while all four neutral atoms have two 3s and four 3p electrons.',
 Chlorine:'Look for seven electrons in the third shell of the Bohr model. In the cloud, select Valence to see the combined density of the 3s and 3p electrons.',
 Argon:'The third shell holds two 3s and six 3p electrons. Compare this filled set of orbitals with the core of potassium.',
 Potassium:'Select Valence to find the single 4s electron beyond the eighteen-electron core. Compare the nuclei to see how the potassium isotopes differ.',
 Calcium:'Select Valence to see the two 4s electrons of neutral calcium. Losing these two electrons produces the calcium ion, Ca²⁺.',
 Scandium:'Select Valence to see the first occupied 3d subshell in the periodic table. Scandium has one 3d electron and two 4s electrons.',
 Titanium:'Compare the nuclei of the titanium isotopes. Their neutron counts differ, while each neutral atom has two 3d and two 4s electrons.',
 Vanadium:'Compare vanadium-50 with vanadium-51. Each neutral atom has three 3d electrons and two 4s electrons, but their nuclei differ by one neutron.',
 Chromium:'Compare the outermost shell with the valence cloud. Chromium has just one 4s electron, yet all five electrons in its half-filled 3d subshell also contribute to valence.',
 Manganese:'Compare manganese with chromium. Both have a half-filled 3d subshell, but manganese has two electrons in 4s.',
 Iron:'Compare the nuclei of the iron isotopes. The neutron count changes while the neutral atoms retain six 3d electrons and two 4s electrons.',
 Cobalt:'In the Bohr model, count the two electrons in the fourth shell. The valence view also includes the seven 3d electrons in the third shell.',
 Nickel:'Compare the nickel isotopes in the nucleus view. Each neutral atom has eight 3d electrons and two 4s electrons.',
 Copper:'The outermost shell holds one 4s electron. Here the valence view includes that electron and the ten electrons in the filled 3d subshell. This neutral atom has zero net charge.',
 Zinc:'The fourth shell has two electrons. In this view the filled 3d subshell joins 4s outside the argon core, giving twelve electrons in the valence filter.',
 Gallium:'Compare gallium with zinc. The gallium filter places the filled 3d subshell in the core and highlights two 4s electrons and one 4p electron.',
 Germanium:'The four valence electrons divide evenly between 4s and 4p. Compare the nuclei of the five germanium isotopes.',
 Arsenic:'The three electrons in 4p occupy separate orbitals. The cloud shows their density averaged over orientations.',
 Selenium:'Compare the six nuclei. All six neutral selenium isotopes share a filled 4s subshell and four electrons in 4p.',
 Bromine:'Look for seven electrons in the fourth shell. Five occupy 4p, one short of a filled subshell.',
 Krypton:'Krypton has filled 4s and 4p subshells. The resulting 36 electrons form the core of rubidium.',
 Rubidium:'Select Valence to see the single 5s electron beyond the filled krypton core. Compare the two nuclei to find the difference in neutron count.',
 Strontium:'Compare the two 5s electrons with the compact krypton core. The electron count stays the same across all four strontium isotopes.',
 Yttrium:'The fourth shell gains a 4d electron. Select Valence to see its density together with that of the two 5s electrons.',
 Zirconium:'Two electrons occupy 4d and two occupy 5s. Count the fourth and fifth shells in the Bohr model, then compare their combined valence density.',
 Niobium:'Niobium has one electron in 5s and four in 4d. The valence filter combines both subshells outside the krypton core.',
 Molybdenum:'Five electrons occupy the half-filled 4d subshell. One more occupies 5s. Compare the nuclei to see how the neutron count changes between isotopes.',
 Technetium:'All technetium isotopes are radioactive. The neutral atom has five electrons in 4d and two in 5s. Compare those seven valence electrons with the 36 in the krypton core.',
 Ruthenium:'One electron occupies 5s, while seven occupy 4d. Compare ruthenium-102 with ruthenium-104 to see the two extra neutrons.',
 Rhodium:'Eight electrons occupy 4d and one occupies 5s. Compare the nine valence electrons with the 36 electrons in the krypton core.',
 Palladium:'Palladium is in period 5, yet its ground state has only four occupied shells. All ten electrons outside the krypton core occupy 4d.',
 Silver:'A single 5s electron lies outside a filled 4d subshell. The valence view combines both subshells. Compare the nuclei of silver-107 and silver-109.',
 Cadmium:'The valence view includes ten electrons in 4d and two in 5s. Compare the nuclei to see how the neutron count changes between isotopes.',
};
const nubase='https://www-nds.iaea.org/amdc/ame2020/nubase_4.mas20.txt';
const sourcesFor=({element,nist,ciaaw,stateSource,number})=>[
 {label:'NIST · '+element+' isotopic composition',href:nist},
 {label:'CIAAW · '+element,href:ciaaw},
 {label:'NIST · Ground state of '+element.toLowerCase(),href:stateSource},
 {label:'Bunge et al. · Hartree–Fock orbitals',href:'https://doi.org/10.1006/adnd.1993.1003'},
 ...(number>=40?[{label:'IAEA · NUBASE2020 nuclear properties',href:nubase}]:[]),
 {label:'NIST · Particle masses',href:'https://physics.nist.gov/cuu/Constants/Table/allascii.txt'},
];

function describe(record){
 const {id,label,number:z,mass,element,config,radius,percent,range,nist,ciaaw,stateSource,neutralMass}=record;
 const {status='Stable'}=record;
 // Group the sampled orbitals as in the reviewed GLB. The 3d subshell
 // belongs to the valence filter for Sc–Zn and the core for Ga–Kr.
 const core=z>36?36:z>30?28:z>18?18:z>10?10:2,outer=z-core,neutrons=mass-z;
 const shell=z>36?5:z>18?4:z>10?3:2;
 const dValence=(z>=21&&z<=30)||z>=39;
 const sCount=z===46?0:[24,29,41,42,44,45,47].includes(z)?1:Math.min(outer,2);
 const dCount=dValence?outer-sCount:0;
 const populations=z===46?'2, 8, 18 and 18':shell===5?'2, 8, 18, '+(8+dCount)+' and '+sCount:
  core===28?'2, 8, 18 and '+outer:
  shell===4?'2, 8, '+(8+dCount)+' and '+sCount:(z>10?'2, 8 and ':'2 and ')+outer;
 const outerOrbitals=z===46?'4d':dValence?(shell-1)+'d + '+shell+'s':outer<=2?shell+'s':shell+'s + '+shell+'p';
 const outerNote=z===46?'Ten electrons fill 4d outside the krypton core. The fifth shell is empty.':
  z>=39?(dCount===1?'One 4d electron':dCount+' electrons in 4d')+
  (sCount===1?' and one 5s electron':' and two 5s electrons')+' lie outside the krypton core.':
  dValence?'This view groups the electrons outside the argon core as valence. It includes '+(dCount===1?'one 3d electron':dCount+' electrons in 3d')+' and '+(sCount===1?'one 4s electron.':'two 4s electrons.'):
  outer<=2?(outer===1?'One electron occupies ':'Two electrons occupy ')+shell+'s.':
  'Two electrons occupy '+shell+'s and '+(outer===3?'one occupies ':(outer-2)+' occupy ')+shell+'p.';
 const valence=outer+' valence electron'+(outer===1?'':'s');
 const subtitle='Neutral '+element.toLowerCase()+' · '+config;
 const nucleus=z+' protons and '+neutrons+' neutrons';
 const sources=sourcesFor(record);
 const reference=record.referenceReason;
 const abundance=reference??(range?range.join('–')+'% of terrestrial '+element.toLowerCase()+' atoms':percent+'% representative terrestrial abundance');
 const surface='A sphere of radius '+radius+' pm encloses 90% of the modeled electron density.';
 const info={
  subtitle,watchFor:watchFor[element],
  observed:label+(reference?' is radioactive.':status==='Radioactive'?' is naturally radioactive.':' is stable.')+' Its nucleus contains '+nucleus+'. The neutral atom has '+z+' electrons.',
  illustrated:'In the fixed-nucleus Hartree–Fock approximation, '+surface.charAt(0).toLowerCase()+surface.slice(1)+' That corresponds to '+Number((z*.9).toFixed(1))+' electrons on average. The nucleus is magnified separately. Particle markers are illustrative.',
  facts:[
   {label:'Nucleus',value:nucleus,sourceHref:nist},
   {label:'Neutral atomic mass',value:neutralMass+' Da',sourceHref:nist},
   {label:'Ground state',value:config+' · '+core+' core electrons and '+valence,sourceHref:stateSource},
   {label:reference?'Reference isotope':'Terrestrial abundance',value:abundance,sourceHref:reference||range?ciaaw:nist},
  ],sources,
 };
 const {sourceSHA256,bytes,poster,field,symbol,key,height,defaultMass}=record;
 const composition=reference?{kind:'reference',defaultMass,reason:reference,source:ciaaw}:{kind:'terrestrial',defaultMass,source:nist,
  ...(range?{range,rangeSource:ciaaw}:{}),...(percent===null?{intervalOnly:true}:{}),...(percent===100?{singleIsotope:true}:{})};
 const nucleons=[...markers('proton',z),...markers('neutron',neutrons)];
 const samples=z*32768;
 const model=Object.freeze({
  id,label,structures:[{id,label}],sourceSHA256,bytes,byteBudget:bytes,preserveMaterials:true,
  deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
  rights:{publicWebsiteUseAuthorized:true},
  thumbnailURL:'/studio/anatomy/library-thumbnails/'+id+'-'+poster+'.webp',
  deliveryURL:'/studio/anatomy/nas/'+id+'-'+sourceSHA256.slice(0,16)+'.glb',
  taxonomy:{collection:'molecules',subcollection:'Atoms',scale:'atomic',systems:[],biologicalGroups:[]},
  studioInfo:{subtitle,description:info.observed+' '+info.watchFor,view:label+' · Four representations',sources},
  viewProfile:{
   openingFrame:{width:4,height:4,fov:26,up:[0,1,0]},openingDirection:[0,0,1],minDistance:3.4,
   atomicViews:{
    ...(record.layerHeights?{layerHeights:record.layerHeights}:{}),
    nucleusFrame:{height,yaw:0,pitch:0},
    field,revision:'v01',initial:'rho',samples,sourceSHA256,
    atom:{element,symbol,mass,number:z,charge:0,key,status,statusSource:z>=40?nubase:ciaaw,percent,composition},
    coreLabel:core===36?'1s–4p · Core':core===28?'1s–3d · Core':shell===4?'1s–3p · Core':z>10?'1s–2p · Core':'1s · Core',
    valenceLabel:outerOrbitals+' · Valence',
    orbitalNote:'The fixed-nucleus Hartree–Fock model averages '+(z>=21?'p and d':'p')+' orbital contributions over all orientations. Brightness shows projected electron density at the same scale for core and valence.',
    layers:{
     rho:{label:'Electron Cloud',names:['samples'],
      note:'The '+samples.toLocaleString('en-US')+' dots sample possible positions of the '+core+' core electrons and '+valence+'.',
      bandNotes:{
       core:core===36?'The 36 electrons through 4p form a filled krypton core.':
        core===28?'The 28 core electrons include the ten electrons in the filled 3d subshell.':
        dValence?'The 18 electrons from 1s through 3p form an argon core. The 3d electrons belong to the third shell and contribute to valence.':
        shell===4?'The first three shells hold 2, 8 and 8 electrons. Together they form the same 18-electron core as neutral argon.':z>10?'The first two shells contain ten core electrons. Two occupy 1s, two occupy 2s and six occupy 2p.':'The compact 1s orbital contains two core electrons.',
       outer:outerNote,
      }},
     iso90:{label:'Probability Surface',names:['boundary','section'],note:surface+' The cutaway shows how density changes with distance from the nucleus.'},
     bohr:{label:'Bohr Model',stationary:true,names:[...nucleons.map(name=>'schematic-'+name),...markers('electron',z)],
      note:'The teal markers show shell populations of '+populations+'. Their positions are illustrative. Electrons have no fixed paths.'},
     nucleus:{label:'Nucleus',names:nucleons,note:'The magnified nucleus contains '+z+' amber protons and '+neutrons+' silver neutrons. Marker sizes and positions are illustrative.'},
    },
   },
  },
 });
 return {model,info};
}
const reviewed=[...isotopes,...SILICON_TO_CALCIUM,...CALCIUM_TO_CHROMIUM,...CHROMIUM_TO_COPPER,...ZINC_TO_YTTRIUM,...ZIRCONIUM_TO_RUTHENIUM,...RUTHENIUM_TO_CADMIUM].map(describe);
export const ISOTOPE_MODELS=Object.freeze(reviewed.map(entry=>entry.model));
export const ISOTOPE_INFORMATION=reviewed.map(({model,info})=>[model.id,info]);
