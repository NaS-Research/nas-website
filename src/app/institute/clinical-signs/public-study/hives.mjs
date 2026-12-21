import {conditionHref} from '../../conditions-library/catalog.mjs';
import {hivesLabelExamples} from './hives-label-examples.mjs';

const assetRoot = '/clinical-signs/urticaria/v08r3-r03-light01';
const modelAsset = '/clinical-signs/urticaria/v08r3-r04/hives-comparison.glb';

export const hivesCase = Object.freeze({
  id: 'urticaria',
  title: 'Hives',
  system: 'Dermatologic',
  region: 'Skin',
  type: 'Sign',
  aliases: ['urticaria', 'wheals', 'welts', 'rash', 'forearm', 'itching'],
  definition: 'Hives (urticaria) are raised welts, also called wheals, that often itch.',
  summary: 'Compare typical skin with raised welts on the same forearm.',
  whatToNotice: 'Look just below the wrist. Several welts merge into a larger patch. Notice their irregular edges and the lighter skin at the centers.',
  color: 'The pink flush is one possible appearance. Welts may also be close to the surrounding skin tone, lighter or darker.',
  context: 'Medicines are one possible trigger. The appearance of a welt alone cannot tell you what caused it.',
  associatedConditions: [
    {name: 'Viral illness', aliases: ['viral infection', 'viral infections'], href: conditionHref('viral-infections'), detail: 'A viral infection can trigger an episode of acute hives.',
      source: {label: 'American Academy of Dermatology · Causes', href: 'https://www.aad.org/public/diseases/a-z/hives-causes'}},
    {name: 'Thyroid autoimmunity', href: conditionHref('autoimmune-thyroid-disease'), detail: 'Chronic spontaneous hives can occur alongside thyroid autoimmunity. Hives alone do not establish thyroid disease.',
      source: {label: 'AAAAI · Chronic hives and autoimmunity', href: 'https://www.aaaai.org/tools-for-the-public/conditions-library/allergies/hives-%28urticaria%29-and-angioedema-overview'}},
  ].filter(item => item.href),
  medicationTriggers: {
    heading: 'Medications that can trigger hives',
    note: 'Some labels report hives as a reaction. NSAIDs can also worsen hives in some people. Hives alone cannot identify the cause. These are selected label examples from the Drug Library.',
    items: hivesLabelExamples,
  },
  sources: [
    {label: 'AAAAI · NSAIDs and chronic hives', href: 'https://www.aaaai.org/allergist-resources/ask-the-expert/answers/2021/nsaidinto'},
    {label: 'International urticaria guideline', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13466004/'},
    {label: 'American Academy of Dermatology · Signs and symptoms', href: 'https://www.aad.org/public/diseases/a-z/hives-symptoms'},
  ],
  media: {
    type: 'comparison',
    model: modelAsset,
    views: [
      {id: 'typical', label: 'Typical skin', asset: assetRoot + '/typical.png',
        alt: 'Back of a wrist and forearm with natural skin creases and no raised welts.'},
      {id: 'with-hives', label: 'With hives', asset: assetRoot + '/with-hives.png',
        alt: 'The same forearm with clusters of raised, pale-centered welts in a pink patch below the wrist.'},
    ],
  },
});
