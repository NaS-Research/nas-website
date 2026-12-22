import {glucoseSources as refs} from '../../data/glucoseStudy.mjs';
export const glucoseTerms={
 lowGlucose:{name:'Hypoglycemia',explanation:'A blood glucose level low enough to be a concern. People may have few or no warning signs.',source:refs.guide.href},
 bloodGlucose:{name:'Blood glucose',explanation:'Glucose is a sugar carried in the blood. Cells use it for energy.',source:refs.guide.href},
 sulfonylurea:{name:'Sulfonylurea',explanation:'A class of diabetes medicines that prompt the pancreas to release more insulin.',source:refs.guide.href},
 glucoseInsulin:{name:'Insulin',explanation:'A hormone that helps glucose move from the bloodstream into cells. Insulin is also used as a medicine.',source:refs.guide.href},
 postural:{name:'Postural tremor',explanation:'A tremor that appears while a person holds part of the body in a position against gravity.',source:refs.movement.href},
};
export const glucosePassages={
 'glucose-overview':[['Hypoglycemia','lowGlucose'],['blood glucose','bloodGlucose']],
 'Why glucose can fall':[['insulin','glucoseInsulin']],
 'glipizide':[['sulfonylurea','sulfonylurea']],
 'tremor-intro':[['postural tremor','postural']]
};
