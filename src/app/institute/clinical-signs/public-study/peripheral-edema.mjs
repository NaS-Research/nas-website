import {conditionHref, getCondition} from '../../conditions-library/catalog.mjs';
import {drugHref, fluidSigns, swellingReports} from '../../../../data/clinicalConnections.mjs';

const heartFailure = getCondition('heart-failure');
const studyRoot = '/clinical-signs/peripheral-edema/foot-v06';
// First frames of the same rotatable v06 mesh, in the order of media.angles.
const orbitPosters = state => ['angled','front','side'].map(angle => studyRoot+'/orbit-'+angle+'-'+state+'.webp');
const approved = '/clinical-signs/peripheral-edema/foot-v05/front-typical.webp';

export const edemaCase = {
  id:'peripheral-edema', title:'Peripheral edema', region:'Legs', system:'Fluid balance', type:'Sign',
  aliases:['peripheral oedema','ankle swelling','swollen ankles','swollen feet','leg swelling','pitting edema','fluid retention','heart failure'],
  definition:'Peripheral edema is swelling from fluid collecting in tissues, often in the feet, ankles or legs.',
  summary:'Compare the same foot and ankle with and without swelling.',
  whatToNotice:'Switch between “Typical” and “With edema”. Look at the hollow beside the ankle bone and the tendons on top of the foot. As fluid collects, the ankle looks wider and the tendons become harder to see.',
  color:'In pitting edema, pressure leaves a temporary dent in the tissue. The shape of the ankle alone cannot tell you whether the swelling pits or what caused it.',
  contextHeading:'When to seek help',
  context:'Seek urgent care for sudden, severe or painful swelling, or unexplained swelling in one leg. Call emergency services for swelling with shortness of breath or chest pain.',
  associatedConditions:[{
    name:heartFailure.name, aliases:['CHF','HF','congestive heart failure'], href:conditionHref(heartFailure.slug),
    detail:'Higher pressure in the veins can push fluid into tissues, often in both legs. Other reasons for swelling include long periods of sitting or standing and poor blood flow through the leg veins.',
    source:fluidSigns, passage:'circulation',
  }],
  medicationTriggers:{
    heading:'Medications associated with swelling',
    note:'These examples come from drug labels. Swelling alone cannot identify a medication as the cause.',
    items:swellingReports.map(drug => ({...drug, href:drugHref(drug.slug), passage:drug.slug})),
  },
  sources:[
    {label:'MedlinePlus · Foot, leg and ankle swelling',href:'https://medlineplus.gov/ency/article/003104.htm'},
    {label:'Merck Manual Professional · Edema and pitting',href:'https://www.merckmanuals.com/professional/cardiovascular-disorders/symptoms-of-cardiovascular-disorders/edema'},
    {label:'NHS · Signs of swelling and when to seek urgent help',href:'https://www.nhs.uk/conditions/oedema/'},
    {label:'Blender Studio · Human Base Meshes, CC0',href:'https://www.blender.org/download/demo-files/'},
    {label:'BodyParts3D · Anatomy reference',href:'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html'},
  ],
  credit:'This example shows swelling around the ankle and on top of the foot in a fictional adult. Appearance alone cannot establish the cause or severity. The front, side and angled views show how swelling can change the outline of the foot. The interactive model adapts the realistic foot from Blender Studio’s Human Base Meshes, with anatomical reference from BodyParts3D.',
  media:{
    type:'comparison', subject:'foot and ankle', width:1088, height:680, frontWidth:720, frontHeight:808,
    coverWidth:1160, coverHeight:566,
    model:studyRoot+'/ankle-study-06.glb', cover:studyRoot+'/cover.webp',
    angles:['Illustration','Front','Side'],
    views:[
      {id:'typical',label:'Typical',orbitPosters:orbitPosters('typical'),asset:studyRoot+'/detail-typical.webp',front:approved,side:studyRoot+'/side-typical.webp',
        alt:'Right foot with distinct ankle bones and visible tendons over the top of the foot.'},
      {id:'edema',label:'With edema',orbitPosters:orbitPosters('edema'),asset:studyRoot+'/detail-edema.webp',front:studyRoot+'/front-edema.webp',side:studyRoot+'/side-edema.webp',
        alt:'The same right foot with a broader ankle, a fuller top of the foot and less visible tendons.'},
    ],
  },
};
