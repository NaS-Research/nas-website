import {conditions} from '../../app/institute/conditions-library/catalog.mjs';
import {canonicalId} from './relations.mjs';
import {findClinicalExamples} from '../../app/institute/clinical-signs/public-study/directory.mjs';
import {publicPath} from './publication.mjs';

const candidates = [
  ['condition','hashimotos-disease','Hashimoto’s disease','condition','autoimmune-thyroid-disease','Autoimmune thyroid disease','https://www.niddk.nih.gov/health-information/endocrine-diseases/hashimotos-disease'],
  ['condition','graves-disease','Graves’ disease','condition','autoimmune-thyroid-disease','Autoimmune thyroid disease','https://www.niddk.nih.gov/health-information/endocrine-diseases/graves-disease'],
  ['condition','hypoparathyroidism','Hypoparathyroidism','condition','hypocalcemia','Hypocalcemia','https://pmc.ncbi.nlm.nih.gov/articles/PMC10118685/'],
  ['condition','venous-insufficiency','Venous insufficiency','sign','peripheral-edema','Peripheral edema','https://medlineplus.gov/ency/article/003104.htm'],
  ['term','wheal','Wheal','sign','urticaria','Hives','https://www.aad.org/public/diseases/a-z/hives-symptoms'],
  ['term','latent-tetany','Latent tetany','sign','trousseau-sign-of-latent-tetany','Trousseau sign of latent tetany','https://pmc.ncbi.nlm.nih.gov/articles/PMC10118685/']
];

const pharmacy = {
  pickup: [['term','Active ingredient'],['term','Drug regimen review'],['term','Dispensing']],
  clearance: [['term','Renal clearance'],['term','Glomerular filtration rate'],['term','Drug interaction'],['condition','Chronic kidney disease']],
  clinic: [['term','Medication therapy management'],['term','Telepharmacy'],['condition','Hypertension'],['term','Home blood pressure measurement']],
  access: [['term','Formulary'],['term','Prior authorization'],['term','Standing order'],['term','Opioid antagonist'],['condition','Opioid use disorder']],
  quality: [['term','Clinical trial'],['term','Antibody'],['term','Compounding'],['term','Quality control']],
  safety: [['term','Pharmacovigilance'],['term','Adverse event'],['symptom','Dizziness'],['term','Patient counseling']]
};
const pharmacyCandidates = Object.entries(pharmacy).flatMap(([lesson, rows]) => rows.map(([kind,name]) =>
  [kind,canonicalId(name),name,'module','pharmacy-practice','The Practice of Pharmacy',null,lesson]
));

const proseCandidates = [
  ['term','formulary','Formulary','research','illinois-part-d-diabetes-formularies','Illinois Medicare Part D research note',null,'the-question'],
  ['term','age-adjusted-rate','Age-adjusted rate','research','heart-disease-deaths-and-age-adjusted-rates','Heart disease deaths and rates','https://www.cdc.gov/nchs/hus/sources-definitions/age-adjustment.htm','age-adjustment'],
  ['term','underlying-cause-of-death','Underlying cause of death','research','heart-disease-deaths-and-age-adjusted-rates','Heart disease deaths and rates',null,'methods'],
  ['term','prior-authorization','Prior authorization','research','illinois-part-d-diabetes-formularies','Illinois Medicare Part D research note',null,'across-illinois'],
  ['term','quantity-limit','Quantity limit','research','illinois-part-d-diabetes-formularies','Illinois Medicare Part D research note',null,'across-illinois'],
  ['term','step-therapy','Step therapy','research','illinois-part-d-diabetes-formularies','Illinois Medicare Part D research note',null,'across-illinois'],
  ['term','rxnorm','RxNorm','research','illinois-part-d-diabetes-formularies','Illinois Medicare Part D research note','https://www.nlm.nih.gov/research/umls/rxnorm/index.html','counting'],
  ['term','variant-call-format','Variant call format','research','clinvar-conflict-atlas','The ClinVar Conflict Atlas',null,'methods'],
  ['term','loss-to-follow-up','Loss to follow-up','research','clinvar-conflict-atlas','The ClinVar Conflict Atlas',null,'persistence'],
  ['term','confidence-interval','Confidence interval','research','clinvar-conflict-atlas','The ClinVar Conflict Atlas',null,'findings'],
  ['term','germline-variant','Germline variant','research','clinvar-conflict-atlas','The ClinVar Conflict Atlas',null,'context'],
  ['term','blood-brain-barrier','Blood-brain barrier','research','blood-brain-barrier-prediction-audit','Testing the limits of blood-brain barrier prediction',null,'question'],
  ['term','matthews-correlation-coefficient','Matthews correlation coefficient','research','blood-brain-barrier-prediction-audit','Testing the limits of blood-brain barrier prediction','https://pubmed.ncbi.nlm.nih.gov/31898477/','statistics'],
  ['term','gyrus','Gyrus','research','introducing-nas-cortex','The NaS Cortex','https://www.ncbi.nlm.nih.gov/books/NBK11138/','cognition-design'],
  ['term','claim-denial','Claim denial','research','ai-hospital-billing-evidence','Healthcare AI and hospital billing',null,'automation-and-accountability'],
  ['term','pharmacoepidemiology','Pharmacoepidemiology','research','chicago-our-chosen-home','Chicago: Our Chosen Home','https://www.pharmacoepi.org/about-ispe/about-pharmacoepidemiology/','pharmacy-and-drug-discovery'],
  ['term','pharmacognosy','Pharmacognosy','research','chicago-our-chosen-home','Chicago: Our Chosen Home','https://pharmacognosy.us/about-the-asp/','pharmacy-and-drug-discovery'],
  ['term','biobank','Biobank','research','chicago-our-chosen-home','Chicago: Our Chosen Home','https://dctd.cancer.gov/data-tools-biospecimens/biospecimens-biobanks/basics','pharmacy-and-drug-discovery'],
  ['term','active-pharmaceutical-ingredient','Active pharmaceutical ingredient','research','chicago-our-chosen-home','Chicago: Our Chosen Home','https://www.fda.gov/regulatory-information/search-fda-guidance-documents/q7a-good-manufacturing-practice-guidance-active-pharmaceutical-ingredients','industry-and-manufacturing'],
  ['term','risk-adjustment','Risk adjustment','research','ai-hospital-billing-evidence','AI, Hospital Billing, and the Standard of Evidence','https://mmshub.cms.gov/measure-lifecycle/measure-specification/data-protocol/risk-adjustment','reading-the-evidence'],
  ['term','health-care-clearinghouse','Health care clearinghouse','research','introducing-nas-denials','Introducing NaS Denials','https://www.cms.gov/priorities/key-initiatives/burden-reduction/administrative-simplification/hipaa/covered-entities','payment-friction'],
  ['term','remittance-advice','Remittance advice','research','introducing-nas-denials','Introducing NaS Denials','https://www.cms.gov/regulations-and-guidance/guidance/manuals/downloads/clm104c22.pdf','workflow'],
  ['term','medicare-redetermination','Medicare redetermination','research','introducing-nas-denials','Introducing NaS Denials','https://www.cms.gov/medicare/appeals-grievances/fee-for-service/first-level-appeal-redetermination-medicare-contractor','specialty-scope'],
  ['term','claim-denial','Claim denial','research','introducing-nas-denials','Introducing NaS Denials',null,'where-work-breaks'],
  ['term','prior-authorization','Prior authorization','research','introducing-nas-denials','Introducing NaS Denials',null,'what-we-are-building'],
  ['term','biconcave','Biconcave','research','introducing-anatomy-studio','Introducing Anatomy Studio','https://openstax.org/books/anatomy-and-physiology-2e/pages/18-3-erythrocytes','explore-the-studio-today'],
  ['term','taste-bud','Taste bud','research','introducing-nas-3d-studio','Introducing NaS 3D Studio','https://www.nidcd.nih.gov/health/taste-disorders','look-closer'],
  ['term','health-disparities','Health disparities','research','why-hyde-park','Why Hyde Park','https://www.nimhd.nih.gov/about/what-are-health-disparities','the-south-side'],
  ['term','food-insecurity','Food insecurity','research','why-hyde-park','Why Hyde Park','https://www.ers.usda.gov/topics/food-nutrition-assistance/food-security-in-the-us/definitions-of-food-security','the-south-side'],
  ['term','her2-negative','HER2 negative','research','pam50-technical-repeatability','PAM50 technical repeatability','https://www.cancer.gov/publications/dictionaries/cancer-terms/def/her2-negative','question-and-design'],
  ['term','wilson-interval','Wilson interval','research','pam50-technical-repeatability','PAM50 technical repeatability','https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm','cross-platform-sensitivity'],
  ['term','noncoding-rna','Noncoding RNA','research','alphagenome-atlas-rnu4-2','AlphaGenome Atlas in RNU4-2','https://www.ncbi.nlm.nih.gov/books/NBK558999/','question'],
  ['term','single-nucleotide-variant','Single-nucleotide variant','research','alphagenome-atlas-rnu4-2','AlphaGenome Atlas in RNU4-2','https://www.cancer.gov/publications/dictionaries/genetics-dictionary/def/single-nucleotide-variant','data-and-methods'],
  ['term','bootstrap-resampling','Bootstrap resampling','research','alphagenome-atlas-rnu4-2','AlphaGenome Atlas in RNU4-2','https://pages.nist.gov/cmomy/reference/generated/cmomy.confidence_interval.html','uncertainty'],
  ['term','microarray','Microarray','research','pam50-technical-repeatability','PAM50 technical repeatability',null,'cross-platform-sensitivity'],
  ['term','spearman-correlation','Spearman correlation','research','pam50-technical-repeatability','PAM50 technical repeatability',null,'frozen-method'],
  ['term','spearman-correlation','Spearman correlation','research','alphagenome-atlas-rnu4-2','AlphaGenome Atlas in RNU4-2',null,'previous-work'],
  ['term','variant-of-uncertain-significance','Variant of uncertain significance','research','clinvar-conflict-atlas','The ClinVar Conflict Atlas',null,'context'],
  ['term','cholestasis','Cholestasis','research','introducing-medical-terminology','Introducing Medical Terminology',null,'hear-it'],
  ['term','bronchospasm','Bronchospasm','module','albuterol','How Albuterol Opens Your Airways',null,'airway-narrowing'],
  ['term','agonist','Agonist','module','albuterol','How Albuterol Opens Your Airways',null,'receptor-signaling'],
  ['term','hypokalemia','Hypokalemia','drug','insulin-lispro','Insulin lispro',null,'safety'],
  ['term','albumin','Albumin','condition','hypocalcemia','Hypocalcemia',null,null],
  ['term','ejection-fraction','Ejection fraction','condition','heart-failure','Heart failure',null,null],
  ['term','whipples-triad','Whipple’s triad','condition','hypoglycemia','Hypoglycemia',null,null],
  ['term','alkalosis','Alkalosis','sign','trousseau-sign-of-latent-tetany','Trousseau sign of latent tetany',null,null],
  ['term','goiter','Goiter','condition','autoimmune-thyroid-disease','Autoimmune thyroid disease','https://www.cancer.gov/publications/dictionaries/cancer-terms/def/goiter'],
  ['term','hyperthyroidism','Hyperthyroidism','condition','autoimmune-thyroid-disease','Autoimmune thyroid disease','https://www.niddk.nih.gov/health-information/endocrine-diseases/hyperthyroidism'],
  ['term','thyroid-stimulating-hormone','Thyroid-stimulating hormone','condition','autoimmune-thyroid-disease','Autoimmune thyroid disease','https://www.niddk.nih.gov/health-information/diagnostic-tests/thyroid'],
  ['term','thyroxine','Thyroxine','condition','autoimmune-thyroid-disease','Autoimmune thyroid disease','https://www.niddk.nih.gov/health-information/diagnostic-tests/thyroid'],
  ['term','ionized-calcium','Ionized calcium','condition','hypocalcemia','Hypocalcemia','https://www.mayocliniclabs.com/test-catalog/overview/8378'],
  ['term','parathyroid-hormone','Parathyroid hormone','condition','hypocalcemia','Hypocalcemia','https://pmc.ncbi.nlm.nih.gov/articles/PMC10118685/'],
  ['term','vertigo','Vertigo','condition','vestibular-neuritis','Vestibular neuritis','https://www.nidcd.nih.gov/health/balance-disorders'],
  ['term','vertigo','Vertigo','condition','benign-paroxysmal-positional-vertigo','Benign paroxysmal positional vertigo','https://www.nidcd.nih.gov/health/balance-disorders']
];

const learnGaps = [
  ['albuterol','How Albuterol Opens Your Airways','airway-narrowing','https://www.nhlbi.nih.gov/health/lungs/respiratory-system',[['bronchiole','Bronchiole'],['alveolus','Alveolus']]],
  ['respiratory','Where Your Next Breath Goes','exchange','https://www.nhlbi.nih.gov/health/lungs/respiratory-system',[['alveolus','Alveolus']]],
  ['respiratory','Where Your Next Breath Goes','case','https://www.ncbi.nlm.nih.gov/books/NBK482501/',[['physiological-dead-space','Physiological dead space']]],
  ['respiratory','Where Your Next Breath Goes','exchange','https://www.ncbi.nlm.nih.gov/books/NBK539907/',[['ventilation-perfusion-ratio','Ventilation-perfusion ratio']]],
  ['saliva','How Your Body Makes Saliva','acinus-and-duct',null,[['acinus','Acinus']]],
  ['saliva','How Your Body Makes Saliva','duct-modification',null,[['bicarbonate','Bicarbonate']]],
  ['saliva','How Your Body Makes Saliva','applied-case',null,[['amylase','Amylase'],['bolus','Bolus']]],
  ['lipoproteins','Lipoprotein Structure and Lipid Transport','structure','https://www.ncbi.nlm.nih.gov/books/NBK305896/',[
    ['lipoprotein','Lipoprotein'],['phospholipid','Phospholipid'],['cholesteryl-ester','Cholesteryl ester'],['triglyceride','Triglyceride']]],
  ['lipoproteins','Lipoprotein Structure and Lipid Transport','intestine','https://www.ncbi.nlm.nih.gov/books/NBK305896/',[
    ['chylomicron','Chylomicron'],['lacteal','Lacteal'],['lipoprotein-lipase','Lipoprotein lipase']]],
  ['lipoproteins','Lipoprotein Structure and Lipid Transport','uptake','https://www.ncbi.nlm.nih.gov/books/NBK305896/',[
    ['receptor-mediated-endocytosis','Receptor-mediated endocytosis'],['endosome','Endosome'],['lysosome','Lysosome']]],
  ['lipoproteins','Lipoprotein Structure and Lipid Transport','families','https://medlineplus.gov/lab-tests/lipoprotein-a-blood-test/',[['lipoprotein-a','Lipoprotein(a)']]]
].flatMap(([id,title,lesson,href,rows])=>rows.map(([key,term])=>['term',key,term,'module',id,title,href,lesson]));
const archiveGaps = [
  ['insulin-therapy','Insulin Therapy','insulin-physiology-regimen',[
    ['basal-insulin','Basal insulin'],['prandial-insulin','Prandial insulin']]],
  ['insulin-therapy','Insulin Therapy','insulin-dose-calculations',[
    ['insulin-stacking','Insulin stacking']]],
  ['insulin-therapy','Insulin Therapy','insulin-devices-aid',[
    ['continuous-glucose-monitoring','Continuous glucose monitoring'],['automated-insulin-delivery','Automated insulin delivery'],['interstitial-glucose','Interstitial glucose']]],
  ['insulin-therapy','Insulin Therapy','insulin-administration-storage',[
    ['lipohypertrophy','Lipohypertrophy']]],
  ['cholinergic-agonists-cholinesterase-inhibitors','Cholinergic Agonists and Cholinesterase Inhibitors','peripheral-cholinesterase-inhibitors',[
    ['acetylcholinesterase','Acetylcholinesterase'],['cholinesterase-inhibitor','Cholinesterase inhibitor']]],
  ['cholinergic-agonists-cholinesterase-inhibitors','Cholinergic Agonists and Cholinesterase Inhibitors','cholinergic-clinical-selection',[
    ['miosis','Miosis']]],
  ['cholinergic-agonists-cholinesterase-inhibitors','Cholinergic Agonists and Cholinesterase Inhibitors','cholinergic-safety-integration',[
    ['fasciculation','Fasciculation']]],
  ['calcium-phosphorus-homeostasis','Calcium and Phosphorus Homeostasis','mineral-regulation',[
    ['ionized-calcium','Ionized calcium'],['parathyroid-hormone','Parathyroid hormone'],['fibroblast-growth-factor-23','Fibroblast growth factor 23']]],
  ['calcium-phosphorus-homeostasis','Calcium and Phosphorus Homeostasis','calcium-measurement',[
    ['albumin','Albumin']]],
  ['calcium-phosphorus-homeostasis','Calcium and Phosphorus Homeostasis','hypocalcemia',[
    ['carpopedal-spasm','Carpopedal spasm'],['laryngospasm','Laryngospasm'],['hypomagnesemia','Hypomagnesemia']]],
  ['calcium-phosphorus-homeostasis','Calcium and Phosphorus Homeostasis','hyperphosphatemia-ckd-mbd',[
    ['hyperphosphatemia','Hyperphosphatemia']]],
  ['heart-failure-pathophysiology','Heart Failure Pathophysiology','heart-failure-definition-and-staging',[
    ['orthopnea','Orthopnea']]],
  ['heart-failure-pathophysiology','Heart Failure Pathophysiology','pump-mechanics-and-remodeling',[
    ['preload','Preload'],['afterload','Afterload']]],
  ['heart-failure-pathophysiology','Heart Failure Pathophysiology','neurohormonal-compensation',[
    ['osmolality','Osmolality'],['natriuretic-peptide','Natriuretic peptide']]],
  ['heart-failure-pathophysiology','Heart Failure Pathophysiology','congestion-and-cardiorenal-physiology',[
    ['cardiorenal-syndrome','Cardiorenal syndrome']]],
  ['chronic-heart-failure-pharmacotherapy','Chronic Heart Failure Pharmacotherapy','hf-treatment-framework',[
    ['angioedema','Angioedema']]],
  ['chronic-heart-failure-pharmacotherapy','Chronic Heart Failure Pharmacotherapy','ras-neprilysin-and-mra',[
    ['neprilysin','Neprilysin']]],
  ['chronic-heart-failure-pharmacotherapy','Chronic Heart Failure Pharmacotherapy','sglt2-and-congestion',[
    ['euglycemic-ketoacidosis','Euglycemic ketoacidosis'],['euvolemia','Euvolemia']]],
  ['chronic-heart-failure-pharmacotherapy','Chronic Heart Failure Pharmacotherapy','additional-hf-therapies',[
    ['transferrin-saturation','Transferrin saturation']]],
  ['acute-decompensated-heart-failure','Acute Decompensated Heart Failure','acute-hf-assessment',[
    ['oliguria','Oliguria'],['pulmonary-capillary-wedge-pressure','Pulmonary capillary wedge pressure']]],
  ['acute-decompensated-heart-failure','Acute Decompensated Heart Failure','decongestion-strategy',[
    ['ultrafiltration','Ultrafiltration']]],
  ['acute-decompensated-heart-failure','Acute Decompensated Heart Failure','congestion-kidney-electrolytes',[
    ['hypokalemia','Hypokalemia']]],
  ['acute-decompensated-heart-failure','Acute Decompensated Heart Failure','vasodilators-and-hemodynamic-support',[
    ['preload','Preload'],['inotropy','Inotropy']]],
  ['acute-decompensated-heart-failure','Acute Decompensated Heart Failure','shock-and-advanced-support',[
    ['cardiogenic-shock','Cardiogenic shock'],['afterload','Afterload']]],
].flatMap(([id,title,chapter,terms])=>terms.map(([key,term])=>['term',key,term,'archived-pharmacy',id,title,null,chapter]));

const queueSource = (kind,id) => kind==='research' ? '/research/'+id :
  kind==='drug' ? '/institute/drug-library/'+id :
  kind==='archived-pharmacy' ? '/institute/pharmacy/modules/'+id : publicPath(kind,id);

export function ownerAuditReferences(dictionary, existing) {
  const queued = new Set(existing.flatMap(row=>[row.key,row.kind+':'+canonicalId(row.name)]));
  const published = new Set(conditions.flatMap(row=>[row.slug,canonicalId(row.name)]));
  const terms = new Set((dictionary??[]).flatMap(row=>[row.id,row.term,...(row.aliases??[])].map(canonicalId)));
  const symptoms = new Set(findClinicalExamples('',{}).filter(row=>row.type==='Symptom').flatMap(row=>[row.id,canonicalId(row.title)]));
  const drafts = new Map();
  for (const [kind,id,name,sourceKind,sourceId,sourceName,href,lesson] of [...candidates,...pharmacyCandidates,...proseCandidates,...learnGaps,...archiveGaps]) {
    const key = kind+':'+id;
    if (queued.has(key) || (kind==='condition' && published.has(id)) ||
        (kind==='symptom' && symptoms.has(id)) || (kind==='term' && (!dictionary || terms.has(id)))) continue;
    const source = queueSource(sourceKind,sourceId);
    if (!source) continue;
    const item = drafts.get(key) ?? {key,kind,name,status:'Missing',detail:'Review the cited material before creating an entry.',uses:[]};
    const locator = lesson ? source+'#'+lesson : source;
    if (!item.uses.some(use=>use.href===locator)) item.uses.push({name:sourceName,href:locator});
    if (href && !item.uses.some(use=>use.href===href)) item.uses.push({name:'Source reference',href});
    drafts.set(key,item);
  }
  return [...drafts.values()];
}
