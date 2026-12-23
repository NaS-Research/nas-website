import {sources} from '../../data/calciumStudy.mjs';

const entry = (name,explanation,source=sources.manual)=>({name,explanation,source:source.href});
export const calciumTerms = {
  hypocalcemia:entry('Hypocalcemia','A lower than expected concentration of calcium in blood. The form of calcium measured matters when interpreting the result.'),
  ionized:entry('Ionized calcium','The free calcium ions in blood. This is the biologically active form of calcium.',sources.test),
  albumin:entry('Albumin','A blood protein that carries some of the calcium in circulation.'),
  pth:entry('Parathyroid hormone','A hormone from small glands near the thyroid that helps regulate calcium and phosphate levels.',sources.position),
  hypoparathyroidism:entry('Hypoparathyroidism','A condition in which the parathyroid glands make too little hormone to maintain normal calcium levels.',sources.position),
  millimole:{...entry('Millimole','One thousandth of a mole, a unit for the amount of a substance.',sources.units),readMore:'Millimole'},
  milliequivalent:{...entry('Milliequivalent','For an ion, multiply the number of millimoles by the magnitude of its electrical charge to get milliequivalents.',sources.units),readMore:'Milliequivalent'},
  tetany:entry('Latent tetany','Nerves and muscles are unusually excitable. A stimulus can reveal a tendency to spasm that was not apparent at rest.',sources.position),
  alkalosis:entry('Alkalosis','A process that makes blood more alkaline. More calcium may bind to proteins, leaving less free calcium.'),
  spasm:entry('Carpal spasm','An involuntary contraction that pulls the wrist and fingers into a characteristic position.',sources.observation),
};

export const calciumPassages = {
  'calcium-overview':[['Hypocalcemia','hypocalcemia'],['blood','blood'],['ionized calcium','ionized']],
  'calcium-total':[['albumin','albumin']],
  'Why calcium can fall':[['Parathyroid hormone','pth']],
  'How clinicians interpret a result':[['symptoms','symptom']],
  'Why the units matter':[['millimole','millimole'],['milliequivalent','milliequivalent']],
  calcitriol:[['hypoparathyroidism','hypoparathyroidism']],
  'trousseau-intro':[['hand spasm','spasm'],['latent tetany','tetany']],
  'trousseau-context':[['ionized calcium','ionized'],['alkalosis','alkalosis']],
};
