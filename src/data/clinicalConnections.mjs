// The same reviewed links drive the forward and return paths. Keep indications
// separate from adverse events, even when both mention the same observation.
export const edemaPath = '/institute/clinical-signs?case=peripheral-edema';
export const fluidSigns = {label:'American Heart Association · Warning signs of heart failure', href:'https://www.heart.org/en/health-topics/heart-failure/warning-signs-of-heart-failure'};

export const heartFailureTherapy = {
  slug:'furosemide', name:'Furosemide',
  detail:'Clinicians may prescribe this diuretic to help the kidneys remove excess salt and water when heart failure causes fluid buildup.',
  source:{label:'DailyMed · Furosemide, indications and usage', href:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=9e493331-dddd-496e-abf8-61747fb67aba'},
};

export const swellingReports = [
  {slug:'amlodipine', name:'Amlodipine', aliases:['Norvasc'],
    detail:'In clinical trials, swelling occurred more often at higher doses.',
    source:{label:'DailyMed · Amlodipine, adverse reactions', href:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=abd6a2ca-40c2-485c-bc53-db1c652505ed'}},
  {slug:'gabapentin', name:'Gabapentin', aliases:['Neurontin'],
    detail:'Adults taking gabapentin for nerve pain after shingles reported peripheral edema more often than those taking a placebo.',
    source:{label:'DailyMed · Gabapentin, adverse reactions in adults with postherpetic neuralgia', href:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=29a70e2d-d3fd-4e32-95dd-7ee721d87388'}},
];

export function clinicalReferenceForDrug(slug) {
  if (swellingReports.some(drug => drug.slug === slug)) return {href:edemaPath, label:'Clinical sign · Peripheral edema'};
  return null;
}
export const drugHref = slug => '/institute/drug-library/' + slug;
