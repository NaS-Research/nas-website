import {sections} from "./catalog.mjs";

// One draw per topic. Each row contains a prompt, answer, explanation and two distractors.
const banks = [
  [
    [
      ["Which detail could be missing from Maya’s prescription record?","A cold remedy bought at another store","Nonprescription products may never appear in a prescription history.","The strength printed on this prescription","The name of its prescriber"],
      ["Which information tells the pharmacist whether two exposures happened close together?","The time each product was taken","A list names products. Timing helps reconstruct exposure.","The name of the shop","The condition printed on the box"],
      ["Which detail helps estimate how much Maya used from a bottle?","The amount taken and the strength on the label","The amount of active ingredient depends on both the strength and how much she took.","The size of the unopened bottle","The brand and product color"]
    ],
    [
      ["Where should Maya look first on an over-the-counter carton to compare substances?","The active ingredient section","This section identifies the substances responsible for the product’s effects.","The storage instructions","The symptom list on the front"],
      ["Where might Maya read “pain reliever” without finding the ingredient name?","The purpose line","A purpose describes a job that several different drugs can do.","The active ingredient line","The expiry date"],
      ["What might say “cold medicine” while leaving the exact combination unclear?","The product name on the front","The front may describe symptoms rather than identify every active ingredient.","The full active ingredient list","The strength per tablet"]
    ],
    [
      ["Which word appears on both of Maya’s original packages?","Acetaminophen","The cold medicine and the prescription both contribute the same active ingredient.","Naltrexone","Ibuprofen"],
      ["Which name on an overseas carton could mean the same thing as acetaminophen?","Paracetamol","Both names refer to the same medicine. Different names can conceal an overlap.","Ibuprofen","Aspirin"],
      ["Which wording describes the medicine’s function rather than naming it?","Fever reducer","Fever reduction is one purpose of acetaminophen. Other drugs can reduce fever too.","Paracetamol","Acetaminophen"]
    ],
    [
      ["Maya says she bought the blue box without a prescription. What follows?","It still belongs in the medication review.","The body is exposed to its ingredients regardless of where it was bought.","It matters only if taken daily.","It will already appear in the prescription list."],
      ["Both products contain the same drug. What can the pharmacist infer from this alone?","The two could add to the same total exposure.","An overlap warrants review. Actual harm cannot be determined from two labels.","Maya has already taken too much.","The two products have equal strengths."],
      ["Why does the pharmacist take excess acetaminophen seriously?","Too much can injure the liver.","Liver damage is a major risk of excessive acetaminophen exposure.","It always causes immediate warning symptoms.","It makes a cold remedy ineffective."]
    ],
    [
      ["Which action uncovers products that are missing from the record?","Ask what else Maya took today.","An open question gives her a chance to include occasional and nonprescription medicines.","Ask whether the prescription looks familiar.","Compare the two brand logos."],
      ["The prescription may need revision. What is the next professional step?","Contact the prescriber to clarify the order.","The prescriber can review the overlap and revise the prescription if needed.","Dispense first and clarify at the next refill.","Tell Maya to choose a new prescription herself."],
      ["What should happen once a revised prescription arrives?","Check the revised order against the product before dispensing.","Resolving a concern verbally does not replace the final verification.","Skip verification because the order changed.","Use the original label with the revised order."]
    ],
    [
      ["What question would reveal occasional supplements?","“What vitamins or supplements do you use, even now and then?”","Asking explicitly helps people recall products they may not think of as medicines.","“Did the prescriber add anything today?”","“Were all your refills on time?”"],
      ["Which question tests whether Maya can repeat the safety check herself?","“Where would you look on a different carton?”","Showing the step demonstrates a skill that transfers to another product.","“Was the explanation clear?”","“Is the pharmacist’s name on the label?”"],
      ["What would help distinguish a product Maya owns from one she used today?","“Which of these did you actually take today?”","Possession and current exposure are different. Ask about actual use.","“What products are in your cabinet?”","“What did you buy last month?”"]
    ]
  ],
  [
    [
      ["Which order detail specifies how much medicine is given at once?","Dose","Dose is the quantity for one administration.","Interval","Route"],
      ["Which order detail changes when the team spaces administrations farther apart?","Interval","The interval is the time between administrations.","Dose","Route"],
      ["Which order detail distinguishes a tablet taken by mouth from an injection?","Route","Route describes how a medicine enters or is applied to the body.","Dose","Interval"]
    ],
    [
      ["What does eGFR estimate?","How well the kidneys filter blood","It helps assess kidney function but does not directly measure the removal of each medicine.","The drug concentration at this moment","The exact time until the next dose"],
      ["Which drug property makes a decline in kidney function especially relevant?","Substantial elimination through the kidneys","The effect of declining filtration depends partly on how the drug is removed.","Its package size","Its status as a prescription drug"],
      ["What evidence helps judge whether a revised order is effective?","The patient’s response after the change","Follow-up connects a change in the order to actual benefit or unwanted effects.","The printed dosing interval","The manufacturer’s packaging"]
    ],
    [
      ["Four equal doses arrive at the same interval. What changes with slower elimination?","More medicine remains before the next dose.","Less leaves in the same window, so the next dose adds to a larger remainder.","Less remains before the next dose.","The amount left stays fixed."],
      ["Keep clearance constant. What happens when the interval is lengthened?","More of the previous dose has time to leave.","The team may consider a longer interval when elimination is slow.","The amount in each dose falls.","The kidneys filter faster."],
      ["What stays fixed when you change only the interval in the simulation?","The amount added at each jump.","Each jump adds one illustrative unit. Its timing changes.","The time of the fourth dose","The remainder before dose four"]
    ],
    [
      ["What does the height just before a jump represent?","Medicine remaining from earlier doses","That amount is already present when the next input arrives.","The total amount ever given","The size of the incoming dose"],
      ["What does the vertical jump itself represent?","An equal input into the model","The graph treats each input as immediate. Real medicines can enter gradually.","An increase in kidney filtration","A sudden rise in the patient’s eGFR"],
      ["What does the downward curve between jumps represent?","Removal over time","The amount drops as the model removes a fraction of what remains.","The size of later doses","A decrease in the dosing interval"]
    ],
    [
      ["One drug changes the effect of a different drug. Which issue is this?","A drug interaction","Two products can interact even if they share no active ingredient.","A shared active ingredient","A change in package strength"],
      ["A pain product and a cold product both contain acetaminophen. Which issue is this?","A duplicate ingredient","Both contribute the same substance to total exposure.","An administration route error","An adverse event proven by the labels"],
      ["One medicine builds up as kidney function falls. What should the team investigate?","Reduced clearance","Accumulation can occur without a second drug or a duplicate product.","A duplicate prescription","A new interaction between two medicines"]
    ],
    [
      ["A filtration result falls. What should the pharmacist do before proposing a schedule?","Review the specific medicine and clinical situation.","A filtration estimate alone cannot choose a dosing schedule.","Use the same interval change for every drug.","Read a new dose from the kidney chart alone."],
      ["The care team has agreed on a new interval. What makes the decision operational?","Help put the updated order in place.","The administration schedule needs to reflect the agreed decision.","Wait for another dose on the old schedule.","Record the idea without changing the order."],
      ["After a schedule change, which action closes the monitoring loop?","Check benefit, unwanted effects and kidney trends.","The team needs to see how the patient responds over time.","Assume the new schedule worked.","Monitor only the supply of infusion bags."]
    ]
  ],
  [
    [
      ["An upper arm measures 34 cm. Which sample cuff fits?","32–42 cm","The measurement falls within the printed range.","22–32 cm","42–52 cm"],
      ["Which example cuff would be too small for a 34 cm arm?","22–32 cm","An undersized cuff may produce a falsely high reading.","32–42 cm","42–52 cm"],
      ["Which example cuff would be too large for a 34 cm arm?","42–52 cm","An oversized cuff may produce a falsely low reading.","22–32 cm","32–42 cm"]
    ],
    [
      ["The patient took a reading immediately after climbing stairs. What helps first?","Rest quietly before measuring.","Activity can influence the result. Begin with a quiet rest.","Repeat immediately while standing.","Switch to a smaller cuff."],
      ["The patient held the arm down by their side. What improves the technique?","Support the arm at heart level.","Position affects comparability. Use a supported bare arm.","Measure over a thick sleeve.","Let the arm hang lower."],
      ["The patient sat with legs crossed and feet dangling. What should change?","Place both feet flat on the floor.","A consistent seated position helps compare readings.","Keep both legs crossed for each reading.","Raise both arms above the head."]
    ],
    [
      ["Which information can a monitor capture directly?","A blood pressure reading","The device measures pressure and cannot describe the patient’s symptoms.","Whether a dose was missed","How the patient felt on standing"],
      ["Which detail requires asking the patient about symptoms?","Feeling lightheaded when standing","The same readings can accompany different experiences.","The pressure in the cuff","The cuff’s printed size range"],
      ["Which part of the history helps the team understand a gap in taking medicine?","A missed dose earlier in the week","Ask how the medicine was actually used and what made it hard to take.","The highest reading alone","The day the cuff was purchased"]
    ],
    [
      ["Which phrase describes a structured review of medicines, goals and follow-up?","Medication therapy management","MTM brings the list, the patient’s experience and a plan together.","Telepharmacy","A formulary exception"],
      ["Which term describes providing the pharmacy consultation by video?","Telepharmacy","A service such as MTM can be delivered remotely.","Clinical trial enrollment","Medication compounding"],
      ["Which task is an example of selecting a device?","Matching the cuff range to the upper arm","The tool must fit before the team can rely on the readings.","Comparing two drug side effects","Choosing the next appointment date"]
    ],
    [
      ["How can the pharmacist judge whether Thursday’s value was unusual?","Compare it with repeated readings under similar conditions.","A series provides context missing from one measurement.","Discard all lower readings.","Use only the highest value."],
      ["The patient mentions lightheadedness. What helps investigate the timing?","Ask when it began relative to standing and taking medicines.","An event timeline supports investigation without proving causation.","Assume the most recent drug caused it.","Wait for another reading before hearing the history."],
      ["What action helps judge whether the plan worked later?","Arrange when and how to review the next log and symptoms.","A scheduled check gives the team a chance to reassess the plan.","Ask the patient to return only if the device fails.","Record the first reading as the final outcome."]
    ],
    [
      ["The device fits, but readings are inconsistent. What can the patient demonstrate?","Their usual measurement technique","Watching the steps can reveal differences the log does not capture.","A preferred insurance alternative","The earliest available appointment"],
      ["Why might a pharmacist ask about the price of a refill?","To uncover a barrier to using the treatment","A plan that is difficult to afford may be hard to follow.","To predict the current blood pressure","To identify the right cuff size"],
      ["What helps the team choose between otherwise suitable medicines?","The patient’s goals, prior experience and full list","Selection depends on what is suitable and feasible for this person.","The largest package available","One high reading without a history"]
    ]
  ],
  [
    [
      ["Which resource lists a plan’s covered medicines?","The formulary","Coverage depends on the particular plan, including any requirements it attaches.","A standing order","A patient’s home log"],
      ["What process may require approval before payment?","Prior authorization","The reviewer checks the plan’s requirements before coverage is approved.","A medication history","Trial enrollment"],
      ["What does the prescriber seek when the preferred drug was poorly tolerated?","A coverage exception","The request asks the plan to consider an alternative under its criteria.","A new standing order","A drug recall"]
    ],
    [
      ["Who sends the exception request in this case?","The prescriber","The prescriber requests coverage for the alternative and supplies the history.","The plan pharmacist","The person manufacturing the drug"],
      ["Who compares the history with the plan criteria in this example?","The plan pharmacist","The reviewer evaluates the submitted documentation against the policy.","The patient","The manufacturer"],
      ["Who supplies the firsthand account of the side effects?","The patient","The patient can describe what happened and why the medicine was stopped.","The reviewer reading the claim","The dispensing software"]
    ],
    [
      ["What evidence supports this fictional plan’s intolerance criterion?","The previous drug, the side effects and why it was stopped","The clinical history connects the request to the specific criterion.","A preference for the new brand","The alternative’s route alone"],
      ["What does the approval in the case actually settle?","Coverage of the alternative under this plan","A coverage decision does not authorize a particular person to administer a drug.","Which pharmacist may give it","Whether side effects can recur"],
      ["What must be checked separately before a pharmacist gives the medicine?","Training, authority, the order and patient eligibility","Payment approval and permission to administer answer different questions.","The order of entries on the formulary","The alternative’s insurance tier alone"]
    ],
    [
      ["Which route describes a tablet taken by mouth?","Oral","The medicine is taken through the mouth.","Topical","Inhaled"],
      ["Which route describes a cream applied to the skin?","Topical","A topical medicine is applied to a surface.","Oral","Inhaled"],
      ["Which route describes an inhaler delivering medication into the airways?","Inhaled","The patient breathes the medicine into the airways.","Oral","Topical"]
    ],
    [
      ["Which injectable example blocks opioid receptors?","Extended-release naltrexone","This opioid antagonist is one treatment option for opioid use disorder.","A long-acting antipsychotic","An inhaled bronchodilator"],
      ["Which example is from a separate psychiatric drug class?","A long-acting antipsychotic","Long-acting antipsychotics are distinct from opioid antagonists.","A vaccine","Extended-release naltrexone"],
      ["Which example calls for checking age and vaccine-specific rules?","A vaccination","Eligibility and the pharmacist’s authority both need checking.","A topical cream","An inhaled medicine"]
    ],
    [
      ["What gives advance directions for eligible people under defined conditions?","A standing order","A standing order has limits and conditions. It does not grant blanket permission.","A list of covered medicines","A record of a side effect"],
      ["What determines whether the same pharmacy service is allowed in a different state?","The applicable law and practice rules there","Training and local rules vary. A rule in one state cannot be assumed elsewhere.","The original state’s law alone","A national insurer’s preference"],
      ["Why can two children of the same age have different vaccination decisions?","The vaccine, screening findings and eligibility may differ.","Age alone cannot establish suitability or permission.","Insurance approval replaces screening.","Age determines all vaccine eligibility."]
    ]
  ],
  [
    [
      ["Which task belongs to clinical trial design?","Planning safety questions and check-in times","A trial team specifies what to monitor and when to collect observations.","Inspecting a production seal","Preparing one tailored formulation"],
      ["Which task is part of manufacturing quality control?","Investigating cap alignment on a production line","The team is examining a possible physical defect in a lot.","Scheduling a trial visit","Asking about home blood pressure"],
      ["Which task illustrates patient-specific compounding?","Preparing an appropriate formulation without an unsuitable ingredient","The preparation addresses a particular patient’s need.","Quarantining a lot of vials","Designing a trial visit"]
    ],
    [
      ["What does the Y-shaped object in the research example represent?","A candidate antibody","The antibody belongs to a separate research example.","An injection device","A closure defect"],
      ["Which detail on the production line triggers investigation?","A cap sitting at an angle","A visible closure defect warrants investigation of the product and process.","A change in the trial calendar","A new prescription label"],
      ["Which detail might lead a pharmacist to consider a tailored preparation?","A patient cannot tolerate an ingredient in the usual preparation.","An individual formulation need can prompt a compounding review.","A cap tilted on a production line","A trial participant missing a visit"]
    ],
    [
      ["What makes safety observations easier to compare between trial participants?","Consistent questions at planned visits","A common approach reduces differences in what the team asks and records.","Separate questions for everyone without a record","Waiting for a causal conclusion before asking"],
      ["What helps a participant report a concern before the next planned visit?","A clear way to contact the research team","A schedule should leave room to report unexpected concerns promptly.","A batch identifier","A single visit at the end of the study"],
      ["What should the team capture before deciding whether the treatment caused an event?","An account of what happened and when","Observation and attribution are separate steps.","A final decision to blame the treatment","An assumption that every symptom is unrelated"]
    ],
    [
      ["In the line example, what follows recognition of the crooked cap?","Hold the batch for review.","The team pauses release while it checks the scope of the defect.","Release the rest without investigation.","Declare every vial contaminated."],
      ["What question should the investigation address?","Is one vial affected or are others affected too?","One visible defect does not establish how widely the problem extends.","Did every participant have the same side effect?","Does the insurer cover another brand?"],
      ["What can connect other vials with the production run under review?","The lot identifier and batch records","Traceability helps the team find products from the same run.","The patient’s appointment dates","The brand color alone"]
    ],
    [
      ["What tells someone which preparation a container holds?","An accurate product label","Labeling connects the contents and directions with the intended use.","A trial schedule","A formulary entry"],
      ["What helps preserve the product while it waits for use?","Following its required storage conditions","Storage requirements can vary among medicines and devices.","Using the same temperature for every device","Recording only the purchase price"],
      ["What helps reconstruct preparation and handling later?","Maintaining the required records","Documentation makes it possible to retrace the work.","Relying on staff memory","Keeping only a picture of the carton"]
    ],
    [
      ["Which comparison checks a patient-specific preparation before it leaves the pharmacy?","The finished preparation against the order","An appropriate preparation still requires verification.","The trial schedule against the refill date","The package color against the previous brand"],
      ["How can the quality team look for a repeated closure defect?","Review the line and other units in the batch.","A single crooked cap calls for checking the process and related units.","Rely on the first inspected vial alone.","Check the drug’s insurance tier."],
      ["How can a pharmacist help determine when participants will be asked about new symptoms?","Help design the trial’s follow-up schedule.","A schedule is part of research planning and safety monitoring.","Choose a different production lot.","Approve a formulary exception."]
    ]
  ],
  [
    [
      ["How many reports on the example screen mention dizziness?","Three reports","Three reports contain the symptom. That count alone does not establish three people.","Two reports","Five reports"],
      ["How many reports in the exercise share the same time and clinic?","Two reports","0481 and 0483 are the pair that deserve a duplicate check.","One report","Three reports"],
      ["How many distinct dizziness episodes definitely occurred?","The available information cannot establish the number.","First decide whether reports refer to the same event.","Exactly three episodes","Exactly two episodes"]
    ],
    [
      ["Which pair might be two accounts of one episode?","0481 and 0483","The times and clinic match, even though the reporters differ.","0481 and 0485","0483 and 0485"],
      ["What would help confirm whether the two matching reports overlap?","Comparing the underlying case details","Time and place are clues. Check the case before combining records.","Counting the word dizziness","Assuming separate reporters mean separate events"],
      ["What is a possible explanation for the symptom besides the medicine under review?","Another medicine or an illness","Other exposures and health changes must be considered before assigning a cause.","A shared report number","The number of reports on the screen"]
    ],
    [
      ["What is the ongoing work of monitoring for possible medication harm called?","Pharmacovigilance","Safety monitoring continues when a medicine is used outside a trial.","Prior authorization","Compounding"],
      ["What is a useful interpretation of an unexpected cluster of reports?","A signal worth investigating","Reports can prompt review without proving a causal relationship.","Proof of a specific cause","A reliable incidence rate"],
      ["Which conclusion goes beyond these reports?","The drug definitely caused the dizziness.","A reported association is insufficient to prove what caused the symptom.","The cases deserve follow-up.","A duplicate report is possible."]
    ],
    [
      ["What changed the pharmacist’s understanding of Maya’s prescription?","She mentioned taking cold medicine.","An additional product revealed an exposure the order alone did not show.","The cartons were different sizes.","The prescription came from a clinic."],
      ["What establishes that Maya’s two original products overlap?","Both labels name acetaminophen.","Comparing active ingredients exposes duplicates across different products.","Both are sold in a pharmacy.","Both cartons use a colored band."],
      ["What information helps evaluate how much Maya may have taken?","The strength, amount and timing of each product","A shared ingredient alone cannot establish that too much was taken.","The date the boxes were purchased","The number of tablets in a sealed box alone"]
    ],
    [
      ["What happens before the prescription is revised in Maya’s case?","The pharmacist contacts the prescriber.","The pharmacist brings the overlap to the prescriber’s attention.","The pharmacist dispenses both products.","Maya chooses her own revised order."],
      ["Who revises Maya’s order in the story?","The prescriber","The revised order follows the pharmacist’s call.","The plan reviewer","The manufacturer"],
      ["What is still needed before handing over the revised medicine?","The pharmacist verifies the new order and product.","A revision must be checked before dispensing.","A new prescription without a product check","A comparison of carton colors"]
    ],
    [
      ["Which response shows Maya can apply the lesson to another cold remedy?","“I’ll compare the active ingredients and ask about overlap.”","That skill works across brands and packaging.","“I’ll compare only brand names.”","“Over-the-counter products don’t count.”"],
      ["Which question best checks that the pharmacist explained the label clearly?","“Can you show me where you’d look on this box?”","A demonstration checks understanding more directly than a yes or no.","“Did you hear everything I said?”","“Are you ready to leave?”"],
      ["Which statement signals that Maya needs another explanation?","“Different box colors mean the drugs must differ.”","Package design cannot establish the identity of an active ingredient.","“I’ll ask if I’m unsure.”","“Different products can share an ingredient.”"]
    ]
  ]
];

export const questions=Object.fromEntries(banks.map((topics,i)=>[sections[i],topics.flatMap((rows,topic)=>
  rows.map(([question,correct,rationale,a,b],k)=>{
    const choices=[a,b],answer=(i+topic+k)%3;
    choices.splice(answer,0,correct);
    return {id:"pharmacy-"+sections[i]+"-"+topic+"-"+k,topic,question,choices,answer,rationale,why:[]};
  })
)]));
