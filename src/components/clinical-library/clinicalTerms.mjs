import {glucoseTerms,glucosePassages} from './glucoseTerms.mjs';
import {calciumTerms, calciumPassages} from './calciumTerms.mjs';

// Short, independently written explanations for public readers. Each phrase
// belongs to a reviewed passage. Never scan unrelated pages for partial matches.
export const studioLinks = {
  heart: '/institute/3d-studio?model=internal-heart-cutaway',
  lungs: '/institute/3d-studio?model=lungs',
  kidneys: '/institute/3d-studio?model=kidneys',
};

export const definitions = {
  ...calciumTerms,
  ...glucoseTerms,
  failure: {
    name: 'Heart failure',
    explanation: 'The heart cannot fill or pump well enough to meet the body’s needs. This can cause breathlessness or fluid buildup.',
    source: 'https://www.nhlbi.nih.gov/health/heart-failure',
    readMore: 'Heart failure',
  },
  peripheral: {
    name: 'Peripheral edema',
    explanation: 'Fluid builds up in tissue away from the center of the body. It often causes swelling around the ankles and feet.',
    source: 'https://medlineplus.gov/ency/article/003104.htm',
    readMore: 'Peripheral edema',
  },
  blood: {
    name: 'Blood',
    explanation: 'Blood carries oxygen and nutrients to tissues and takes away waste. It contains cells and platelets suspended in a liquid called plasma.',
    source: 'https://medlineplus.gov/blood.html',
    readMore: 'Blood',
  },
  dyspnea: {
    name: 'Dyspnea',
    explanation: 'A feeling of uncomfortable or difficult breathing, often described as shortness of breath.',
    source: 'https://www.cancer.gov/publications/dictionaries/cancer-terms/def/dyspnea',
    readMore: 'Dyspnea',
  },
  reduced: {
    name: 'Heart failure with reduced ejection fraction',
    explanation: 'In this pattern, the left ventricle pumps out 40% or less of the blood it holds with each beat. Clinicians use other findings to diagnose heart failure.',
    source: 'https://www.heart.org/en/health-topics/heart-failure/what-is-heart-failure/types-of-heart-failure',
    readMore: 'Heart failure with reduced ejection fraction',
  },
  preserved: {
    name: 'Heart failure with preserved ejection fraction',
    explanation: 'In this pattern, the left ventricle pumps out at least 50% of its blood with each beat. It may still need unusually high pressure to fill. The percentage alone cannot confirm heart failure.',
    source: 'https://www.heart.org/en/health-topics/heart-failure/what-is-heart-failure/types-of-heart-failure',
    readMore: 'Heart failure with preserved ejection fraction',
  },
  ventricle: {
    name: 'Left ventricle',
    explanation: 'The lower chamber on the left side of the heart. It sends oxygen-rich blood through the aorta to the body.',
    source: 'https://www.nhlbi.nih.gov/health/heart/blood-flow',
    readMore: 'Left ventricle',
  },
  vein: {
    name: 'Vein',
    explanation: 'A blood vessel that carries blood toward the heart.',
    source: 'https://www.nhlbi.nih.gov/health/heart/blood-flow',
    readMore: 'Vein',
  },
  tissue: {
    name: 'Tissue',
    explanation: 'A group of cells that work together to perform a particular function in the body. Muscle is one example.',
    source: 'https://www.cancer.gov/publications/dictionaries/cancer-terms/def/tissue',
    readMore: 'Tissue',
  },
  echo: {
    name: 'Echocardiogram',
    explanation: 'A test that uses sound waves to make moving pictures of the heart. The imaging technique is called echocardiography.',
    source: 'https://medlineplus.gov/ency/article/003869.htm',
    readMore: 'Echocardiography',
  },
  ultrasound: {
    name: 'Ultrasound',
    explanation: 'An imaging technique that uses the echoes of high-frequency sound waves to show structures inside the body.',
    source: 'https://medlineplus.gov/ency/article/003336.htm',
    readMore: 'Ultrasound',
  },
  ef: {
    name: 'Ejection fraction',
    explanation: 'The percentage of blood a ventricle pumps out with one beat. For example, if it holds 100 mL and pumps out 60 mL, the ejection fraction is 60%.',
    source: 'https://www.heart.org/en/health-topics/heart-failure/diagnosing-heart-failure/ejection-fraction-heart-failure-measurement',
    readMore: 'Ejection fraction',
  },
  mildly: {
    name: 'Mildly reduced ejection fraction',
    explanation: 'A left ventricular ejection fraction of 41% to 49%. This measurement alone does not establish a diagnosis of heart failure.',
    source: 'https://www.heart.org/en/health-topics/heart-failure/diagnosing-heart-failure/ejection-fraction-heart-failure-measurement',
    readMore: 'Heart failure with mildly reduced ejection fraction',
  },
  symptom: {
    name: 'Symptom',
    explanation: 'Something a person experiences, such as breathlessness or tiredness, and can describe to a clinician.',
    source: 'https://www.cancer.gov/publications/dictionaries/cancer-terms/def/symptom',
    readMore: 'Symptom',
  },
  diuretic: {
    name: 'Diuretic',
    explanation: 'A medicine that increases the amount of urine the kidneys make. Some diuretics help the body get rid of excess salt and water.',
    source: 'https://www.cancer.gov/publications/dictionaries/cancer-terms/def/diuretic',
    readMore: 'Diuretic',
  },
  pitting: {
    name: 'Pitting edema',
    explanation: 'Swelling that leaves a temporary indentation after pressure is released. Some types of swelling do not pit.',
    source: 'https://medlineplus.gov/ency/article/003103.htm',
    readMore: 'Pitting edema',
  },
  chest: {
    name: 'Chest pain',
    explanation: 'Pain, tightness or heaviness in the chest. Call emergency services if it occurs with swelling in a foot, ankle or leg.',
    source: 'https://www.nhs.uk/conditions/oedema/',
    readMore: 'Chest pain',
  },
  trial: {
    name: 'Clinical trial',
    explanation: 'A research study in people that tests a medical approach, such as a treatment, and tracks its effects.',
    source: 'https://www.cancer.gov/publications/dictionaries/cancer-terms/def/clinical-trial',
    readMore: 'Clinical trial',
  },
  phn: {
    name: 'Postherpetic neuralgia',
    explanation: 'Nerve pain that continues in the affected area after the shingles rash has healed.',
    source: 'https://medlineplus.gov/ency/patientinstructions/000555.htm',
    readMore: 'Postherpetic neuralgia',
  },
  hypothyroidism: {
    name: 'Hypothyroidism',
    explanation: 'The thyroid gland makes less thyroid hormone than the body needs.',
    source: 'https://www.niddk.nih.gov/health-information/endocrine-diseases/hypothyroidism',
    readMore: 'Hypothyroidism',
  },
  tendon: {
    name: 'Tendon',
    explanation: 'A strong band of tissue that carries a muscle’s pull to a bone or another structure.',
    source: 'https://www.cancer.gov/publications/dictionaries/cancer-terms/def/tendon',
    readMore: 'Tendon',
  },
  placebo: {
    name: 'Placebo',
    explanation: 'An inactive treatment made to resemble the treatment being studied. It gives researchers a comparison group.',
    source: 'https://www.cancer.gov/publications/dictionaries/cancer-terms/def/placebo',
    readMore: 'Placebo',
  },
};

const passages = {
  ...calciumPassages,
  ...glucosePassages,
  overview: [['heart failure','failure'],['blood','blood'],['dyspnea','dyspnea']],
  HFrEF: [['Reduced ejection fraction','reduced']],
  HFpEF: [['Preserved ejection fraction','preserved']],
  chamber: [['left ventricle','ventricle']],
  'Why ankles can swell': [['veins','vein'],['tissues','tissue'],['lungs','lungs']],
  'How clinicians assess it': [
    ['echocardiogram','echo'],['ultrasound','ultrasound'],['ejection fraction','ef'],
    ['mildly reduced ejection fraction','mildly'],['symptoms','symptom'],
  ],
  furosemide: [['diuretic','diuretic'],['kidneys','kidneys']],
  swelling: [['Peripheral edema','peripheral'],['tissues','tissue']],
  'thyroid-underactive': [['hypothyroidism','hypothyroidism']],
  'edema-observation': [['tendons','tendon']],
  pressure: [['pitting edema','pitting']],
  urgent: [['shortness of breath','dyspnea'],['chest pain','chest']],
  circulation: [['veins','vein']],
  amlodipine: [['clinical trials','trial']],
  gabapentin: [['nerve pain after shingles','phn'],['placebo','placebo']],
};

export function clinicalSegments(text, passage) {
  const result = [];
  let start = 0;
  for (const [label,key] of passages[passage] ?? []) {
    const index = text.indexOf(label,start);
    if (index < 0) continue;
    if (index > start) result.push({text:text.slice(start,index)});
    result.push({text:label,key});
    start = index + label.length;
  }
  if (start < text.length) result.push({text:text.slice(start)});
  return result;
}

// Match the existing verified navigation grant. The destination still checks
// the owner session and RLS. No dictionary records are fetched by the study.
export function dictionaryLink(member, key) {
  const name = definitions[key]?.readMore;
  if (!name || member?.status !== 'ready' || member.authenticated !== true ||
      !member.pathname || member.footerPath !== member.pathname ||
      !Array.isArray(member.footerPreviewLinks)) return null;
  const grant = member.footerPreviewLinks.find(link => link.href === '/institute/medical-terminology');
  return grant ? grant.href+'?term='+encodeURIComponent(name.toLowerCase().replaceAll(' ', '-')) : null;
}
