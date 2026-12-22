import {sections} from "./catalog.mjs";
const term = label => [label,"/institute/medical-terminology/glossary?q="+encodeURIComponent(label)];
const condition = label => [label,"/institute/conditions-library?q="+encodeURIComponent(label)];
const acetaminophen=["Acetaminophen · Drug Library","/institute/drug-library/acetaminophen"];
const law=["Illinois Pharmacy Practice Act · § 3(d)","https://www.ilga.gov/legislation/ilcs/fulltext?DocName=022500850K3"];
const fda=["FDA · Acetaminophen","https://www.fda.gov/drugs/safe-use-over-counter-pain-relievers-and-fever-reducers/acetaminophen"];
const units=[
 {
 tab:"Pickup", title:"Two boxes at the counter",
 objective:"Find an ingredient shared by a prescription and a cold medicine.",
 intro:"“Anything else you took today?” Maya almost says no. Then she remembers the blue box. “Just some cold medicine.” She bought it without a prescription, so the pharmacy’s list may have no record of it.",
 prompt:"Before you read the backs of the cartons, decide what you would compare.",
 before:["What counts as a medicine?", "A drug regimen review starts with what someone actually uses. A pharmacist asks about prescriptions, over-the-counter products, vitamins and supplements, including occasional doses. What did Maya take, how much, and when? A list of prescriptions alone cannot answer those questions.","Maya lives in the United States. The services a pharmacist can provide depend on local law, training and the setting. Those rules vary across states and countries."],
 after:["Why the pharmacist pauses", "Acetaminophen relieves pain and reduces fever. You may also see the name paracetamol. A cold product and a pain medicine can have different purposes yet add to the same total exposure. Too much acetaminophen can seriously damage the liver.",
 "Finding an overlap is a reason to check the details. It cannot establish that Maya took too much. Her pharmacist pauses the handoff and contacts the prescriber. We’ll come back to the counter after we see how other pharmacists work through uncertainty."],
 resources:[acetaminophen,term("active ingredient"),term("drug regimen review"),term("dispensing")],
 sources:[fda,["FDA · Reading the Drug Facts label","https://www.fda.gov/drugs/understanding-over-counter-medicines/over-counter-drug-facts-label"]]
 },
 {
 tab:"Hospital",title:"What remains between doses?",
 objective:"Predict what happens when the kidneys clear a medicine more slowly.",
 intro:"On rounds, a pharmacist sees a familiar medication order beside an unfamiliar change in the kidney results. The order is unchanged. The patient’s ability to clear the drug may have changed overnight.",
 prompt:"Look for the amount left just before the next dose.",
 before:["An order is a starting point","The team checks the drug, reason for use, amount per dose, route and interval. The pharmacist compares the order with the full list for interactions. One medicine can change how another works, even when the two share no ingredient.",
 "For a drug eliminated mainly by the kidneys, the estimated glomerular filtration rate, or eGFR, can inform the review. It estimates kidney filtration. It doesn’t tell you exactly how fast a particular drug leaves the body."],
 after:["A sink with a slow drain","Imagine adding the same cup of water to a sink every few minutes. When the drain slows, more remains before the next cup arrives. Giving the sink more time to drain can reduce the buildup. A real drug can also move between tissues or leave by other routes.",
 "Depending on the medicine and the clinical situation, the team might lengthen the interval, change the amount or make another choice. The pharmacist helps implement the agreed order and watches for benefit, unwanted effects and changes in kidney function. The graph cannot set a patient’s schedule."],
 resources:[term("renal clearance"),term("glomerular filtration rate"),term("drug interaction"),condition("chronic kidney disease")],
 sources:[["NIDDK · Kidney function and drug dosing","https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/ckd-drug-dosing-providers"],law]
 },
 {
 tab:"Clinic",title:"Reading a week of blood pressures",
 objective:"Combine measurement quality, a pattern of readings and the patient’s experience in a follow-up plan.",
 intro:"A patient brings in a home blood pressure log. “The numbers look different this week. And I feel lightheaded when I stand.” Which part of that story would you check first?",
 prompt:"Try the cuff fit check, then look for the detail a monitor can’t record.",
 before:["Check the instrument first","A cuff made for a different arm size can distort a reading. Compare the measured upper arm circumference with the cuff’s printed range. For a seated home reading, rest quietly, support the bare arm at heart level and keep both feet flat. Consistent technique makes different days easier to compare."],
 after:["What a medication review adds","A pharmacist asks when symptoms started, what the person actually takes and whether cost or side effects make the plan hard to follow. A symptom near a dose deserves attention. Timing alone cannot establish its cause.",
 "In medication therapy management (MTM), the pharmacist and patient review the full list and goals, identify problems, agree on an action plan with the care team and arrange follow-up. They might select a better-fitting device or discuss a medicine change. A remote consultation by video is an example of telepharmacy."],
 resources:[term("medication therapy management"),term("telepharmacy"),condition("hypertension"),["Blood pressure · Clinical Signs","/institute/clinical-signs?q=blood%20pressure"]],
 sources:[["American Heart Association · Home monitoring","https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/monitoring-your-blood-pressure-at-home"],["Outpatient pharmacy by phone and video","https://pubmed.ncbi.nlm.nih.gov/39472180/"]]
 },
 {
 tab:"Access",title:"Coverage and permission to give a medicine",
 objective:"Separate a plan’s coverage decision from the authority to administer a medicine.",
 intro:"An insurer prefers an injection a patient tried before. Side effects made them stop. The prescriber asks the plan to cover an alternative. A pharmacist working for the plan needs to know what happened during that earlier trial.",
 prompt:"Choose the evidence that answers this particular plan’s question.",
 before:["The exception request","A formulary is a plan’s list of covered medicines. Some plans require approval before they pay. This is called prior authorization. In this fictional case, documented intolerance to the preferred drug can qualify the patient for an exception. Each plan sets its own criteria."],
 after:["Why age alone can’t answer the question","Suppose two children, ages five and seven, come in for vaccines. Can a pharmacist give both shots? Illinois law describes a pathway starting at age three, with additional restrictions on certain vaccines for children under seven. Vaccine type, patient eligibility, training, a valid prescription or standing order where required, and the applicable setting all matter.",
 "A standing order gives advance directions for eligible patients under specified conditions. Before any real vaccination, check the current law, applicable protocol and individual screening requirements. Rules vary by state and country."],
 resources:[term("formulary"),term("prior authorization"),term("standing order"),term("opioid antagonist"),condition("opioid use disorder"),["Inhaled medicines · Albuterol","/institute/albuterol"]],
 sources:[law,["SAMHSA · Naltrexone","https://www.samhsa.gov/substance-use/treatment/options/naltrexone"],["AMCP · Prior authorization","https://www.amcp.org/concepts-managed-care-pharmacy/prior-authorization"]]
 },
 {
 tab:"Quality",title:"From a trial plan to a tilted cap",
 objective:"Distinguish a research question, a manufacturing defect and a patient-specific preparation.",
 intro:"In a biotech meeting, a pharmacist studies a drawing of a Y-shaped antibody. In a manufacturing plant, another watches vials pass under a camera. Both are looking for problems. The evidence each needs is different.",
 prompt:"Plan a safety check for the trial, then see if you can spot the defect on the line.",
 before:["Before the first follow-up","A clinical trial is a planned study in people. Pharmacists can help decide which unwanted events to watch for, when to check in and how to record what happened. Asking the same questions at the same planned visits makes reports easier to compare. Participants still need a way to report concerns between visits."],
 after:["One patient, one preparation","In a separate pharmacy service, a patient may need a preparation without an ingredient they cannot tolerate. When appropriate, compounding lets a qualified professional prepare a tailored medicine. This is different from investigating a production batch.",
 "The team checks the preparation against the order, labels it, follows the required storage conditions and documents the work. Clear records can connect a patient, product and lot when a concern arises later. Medicines and devices each have their own storage requirements."],
 resources:[term("clinical trial"),term("antibody"),term("compounding"),term("quality control")],
 sources:[["FDA · Compounding questions and answers","https://www.fda.gov/drugs/human-drug-compounding/compounding-and-fda-questions-and-answers"],["Bureau of Labor Statistics · Pharmacists","https://www.bls.gov/ooh/healthcare/pharmacists.htm"],law]
 },
 {
 tab:"Safety",title:"What three reports can tell you",
 objective:"Weigh a safety signal and explain how to close Maya’s case at pickup.",
 intro:"Three reports mention dizziness after a medicine. A government pharmacist asks whether there were three distinct events. At Maya’s pharmacy the question runs in the other direction. Could two different packages have one ingredient in common?",
 prompt:"Compare the reports before you count events. Then use that same habit at the counter.",
 before:["A clue worth following","Monitoring medicines for possible harm is called pharmacovigilance. A report describes an event someone noticed. It can raise a useful question even before anyone knows the cause. Two people might report the same episode. Other medicines or illnesses may also explain the symptom."],
 after:["Back to Maya","The pharmacist calls the prescriber, who revises the order. Before dispensing, the pharmacist checks the revised order and product, then shows Maya where acetaminophen appears on both original labels. Counseling gives Maya a way to spot the same problem with another brand.",
 "A teach-back question checks the explanation. “If you picked up another cold medicine tomorrow, what would you look for?” Maya can point to the active ingredients, compare names and ask for a review before combining products."],
 resources:[acetaminophen,term("pharmacovigilance"),term("adverse event"),["Dizziness · Clinical Signs","/institute/clinical-signs?q=dizziness"],term("patient counseling")],
 sources:[["FDA · MedWatch","https://www.fda.gov/consumers/consumer-updates/fda-101-how-use-consumer-complaint-system-and-medwatch"],["FDA · Interpreting safety reports","https://www.fda.gov/drugs/surveillance/fdas-adverse-event-reporting-system-faers"],fda]
 }
];
export const lessons=units.map(({before,after,...lesson})=>lesson);
function block([title,...paragraphs]){return [[title,paragraphs]]}
export const teaching=Object.fromEntries(units.map(({before,after},i)=>[sections[i],{before:block(before),after:block(after)}]));
export const course={
 objectives:lessons.map(l=>l.objective),
 takeaway:"At pickup, on rounds or in a safety office, the pharmacist asks what information could change a decision. Maya’s cold medicine supplied the missing detail.",
 debrief:["What changed at pickup?","Maya’s two packages exposed a possible overlap. Her pharmacist checked the full history, contacted the prescriber and verified the revised order. Asking Maya to show where she would look next time made the safety check a skill she could take home."]
};
