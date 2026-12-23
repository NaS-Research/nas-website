// These selectors describe rendered prose only. They never enter question snapshots.
export const studyLinks = {
  'albuterol:signaling': [['membrane', 'term', 'membrane']],
  'perioperative-allergy-assessment:Phenotype': [['urticaria', 'sign', 'urticaria']],
  'nutrition-ans-cardiovascular-one:adrenergic-pharmacology:3': [['hypoglycemia', 'condition', 'hypoglycemia']],
  'endocrine-pulmonary-genitourinary:diabetes-and-hyperglycemic-emergencies:1': [['heart failure', 'condition', 'heart-failure']],
  'cns-two-acute-care:pediatrics-weight-and-special-populations:3': [['hypoglycemia', 'condition', 'hypoglycemia']],
};

const feedback = [
  ['/institute/saliva', /^saliva-acinar-(?:[1-9]|10)$/, 'ions', 'ion'],
  ['cholinergic-agonists-cholinesterase-inhibitors', /^choli-010$/, 'depolarization', 'depolarization'],
  ['antihypertensive-medicinal-chemistry', /^antihypertensive-medchem-08[1-4]$/, 'neurotransmitter', 'neurotransmitter'],
  ['antiarrhythmic-pharmacology-medicinal-chemistry', /^antiarrhythmic-pharmacology-0(?:1[789]|20)$/, 'depolarization', 'depolarization'],
];

export function feedbackLinks(moduleId, questionId, submitted) {
  if (submitted !== true) return null;
  const row = feedback.find(([module, pattern]) => module === moduleId && pattern.test(questionId));
  return row ? {explanation: [[row[2], 'term', row[3]]]} : null;
}
