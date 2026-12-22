import {conditionHref, getCondition} from '../../conditions-library/catalog.mjs';

function association(slug, detail) {
  const record = getCondition(slug);
  if (!record) return null;
  const {name, aliases, sources} = record;
  return {name, aliases, href: conditionHref(slug), detail,
    source: {label: sources[0].title, href: sources[0].href}};
}

export const associatedConditions = [
  association('vestibular-neuritis', 'The eyes can move even when the head is still. The movement is often horizontal with a slight twist.'),
  association('benign-paroxysmal-positional-vertigo', 'When the horizontal canal is involved, turning the head while lying down can trigger side-to-side eye movements.'),
].filter(Boolean);

// Brand names are search aliases. Each set ID identifies a reviewed product label.
const labels = [
  ['carbamazepine', 'Tegretol', '047bc284-060a-4db9-bf37-75d10f95a0a6'],
  ['oxcarbazepine', 'Trileptal', '03bec567-a9c3-4d82-9679-fec5324d0df6'],
  ['gabapentin', 'Neurontin', '29a70e2d-d3fd-4e32-95dd-7ee721d87388'],
  ['lamotrigine', 'Lamictal', '003663e5-c0c7-4fc1-a64d-313f2a5b10d2'],
  ['topiramate', 'Topamax', '021005ab-6a00-40d8-9aee-20c91613b4d5'],
  ['pregabalin', 'Lyrica', '0101cd1f-4a95-40e9-86a8-ccde8d656e3d'],
  ['clonazepam', 'Klonopin', 'cfa0d79a-843c-4b88-95a1-e9511d649ca1'],
];

export const medicationTriggers = {
  heading: 'Medications associated with nystagmus',
  note: 'These Drug Library examples list nystagmus as a possible side effect. The pattern can vary. Eye movements alone cannot tell you whether a medication is the cause.',
  items: labels.map(([slug, alias, setId]) => {
    const name = slug[0].toUpperCase() + slug.slice(1);
    return {
      name, aliases: [alias], href: '/institute/drug-library/' + slug,
      source: {label: 'DailyMed · ' + name, href: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=' + setId},
    };
  }),
};

export const clinicalSources = [
  {label: 'American Academy of Ophthalmology · Nystagmus', href: 'https://www.aao.org/eye-health/diseases/what-is-nystagmus'},
  {label: 'EyeWiki · Nystagmus', href: 'https://eyewiki.aao.org/Nystagmus'},
  ...associatedConditions.map(item => item.source),
  ...medicationTriggers.items.map(item => item.source),
];
