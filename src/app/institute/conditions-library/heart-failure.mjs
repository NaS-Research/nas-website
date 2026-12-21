import {drugHref, edemaPath, fluidSigns, heartFailureTherapy} from '../../../data/clinicalConnections.mjs';

export const heartFailure = {
  slug:'heart-failure', name:'Heart failure', category:'Cardiovascular conditions',
  aliases:['HF','CHF','congestive heart failure','HFrEF','HFpEF','HFmrEF','peripheral edema','oedema','ankle swelling','dyspnea'],
  summary:'The heart has trouble filling or pumping enough blood. Fluid can build up in the lungs or legs.',
  overview:'In heart failure, the heart has trouble filling with blood or pumping enough to meet the body’s needs. The heart still beats. A person may feel tired or short of breath (dyspnea), especially during activity or when lying flat.',
  comparisonLabel:'Two patterns of heart failure',
  comparison:[
    {name:'Reduced ejection fraction',pattern:'HFrEF',body:'The left ventricle, the heart’s main pumping chamber, squeezes less effectively. A smaller share of its blood leaves with each beat.'},
    {name:'Preserved ejection fraction',pattern:'HFpEF',body:'A stiff left ventricle may need higher pressure to fill, even when it pumps out a normal percentage of blood with each beat.'},
  ],
  sections:[
    {heading:'Why ankles can swell',body:'As pressure rises in the veins, fluid can move into nearby tissues. After a person stands for a while, gravity makes swelling more noticeable around the feet and ankles. Fluid in the lungs can make breathing harder.'},
    {heading:'How clinicians assess it',body:'An echocardiogram uses ultrasound to show how the heart fills and pumps. It can measure the ejection fraction, the percentage of blood the left ventricle pumps out per beat. Some people fall between the two patterns above, with a mildly reduced ejection fraction. Clinicians interpret this measurement alongside symptoms, an exam and blood tests.'},
  ],
  signs:[
    {title:'Peripheral edema',href:edemaPath,context:'Fluid can collect in both ankles or legs. Swelling has many possible causes.'},
    {title:'Rapid weight gain',context:'Retaining fluid can cause weight to rise over a short time.'},
    {title:'Prominent neck veins',context:'A clinician may see fuller neck veins when pressure rises in the veins returning blood to the heart.'},
  ],
  medications:[{title:heartFailureTherapy.name,href:drugHref(heartFailureTherapy.slug),context:heartFailureTherapy.detail}],
  sources:[
    {title:'NHLBI · What is heart failure?',href:'https://www.nhlbi.nih.gov/health/heart-failure'},
    {title:'NHLBI · Symptoms and signs',href:'https://www.nhlbi.nih.gov/health/heart-failure/symptoms'},
    {title:'NHLBI · Diagnosis and ejection fraction',href:'https://www.nhlbi.nih.gov/health/heart-failure/diagnosis'},
    {title:'AHA, ACC and HFSA · Heart failure guideline, including filling pressures',href:'https://professional.heart.org/en/science-news/2022-guideline-for-the-management-of-heart-failure/top-things-to-know'},
    {title:'American Heart Association · Types of heart failure',href:'https://www.heart.org/en/health-topics/heart-failure/what-is-heart-failure/types-of-heart-failure'},
    {title:'MedlinePlus · How furosemide works',href:'https://medlineplus.gov/druginfo/meds/a682858.html'},
    ...[fluidSigns,heartFailureTherapy.source].map(({label,href})=>({title:label,href})),
  ],
};
