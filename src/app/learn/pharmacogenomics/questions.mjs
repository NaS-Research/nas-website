import {sections} from './catalog.mjs';
const banks=[
 [
  [
   [
    "Which question could PGx help answer?",
    "Could a DNA difference affect response to a medicine?",
    "Who may access a record?",
    "Has the lab destroyed the swab?",
    "PGx connects genetic differences with responses to medicines."
   ],
   [
    "What does Simone’s proposed test examine?",
    "Selected differences in DNA",
    "Every detail of her health",
    "Her insurance benefits",
    "A lab can only report on what its test examines."
   ],
   [
    "Why might clopidogrel work differently for two people?",
    "Their bodies may activate it differently",
    "The report has different readers",
    "They use different test accounts",
    "Differences in the activation step can affect how much active medicine is available."
   ],
   [
    "What can help explain Simone’s result?",
    "Other medicines she takes",
    "The brand of swab alone",
    "The report length alone",
    "Medicines and health history give a genetic finding context."
   ],
   [
    "What might a finding mean for a biological relative?",
    "It might be relevant to them",
    "It proves their result is identical",
    "It tells them which medicine to take",
    "Relatives share some DNA. They can have different results."
   ],
   [
    "Which conclusion fits Simone’s visit?",
    "She is weighing a choice",
    "She has already received her results",
    "She has changed medicines",
    "Simone imagines the notification before deciding whether to test."
   ]
  ],
  [
   [
    "What reaches the clinic from the lab in Simone’s example?",
    "The report",
    "A new prescription",
    "A hiring decision",
    "The lab sends information about the selected DNA differences to the care team."
   ],
   [
    "The lab discards the swab. What could remain?",
    "The report in the chart",
    "Only an unused kit",
    "No record anywhere",
    "The clinic can keep the report separately from the lab sample."
   ],
   [
    "Simone closes her home test account. What still needs checking?",
    "Whether the sample was destroyed",
    "Whether the report was ever written",
    "Whether her care team ordered the kit",
    "Closing an account and destroying a physical sample are separate actions."
   ],
   [
    "What can Simone generally request from a covered clinic?",
    "A copy of her result in the care record",
    "All relatives’ results",
    "A guarantee of benefit",
    "HIPAA generally gives her access to her own information in records used to make decisions about her."
   ],
   [
    "What helps Simone give informed consent?",
    "Discussing the test’s limits and risks",
    "Agreeing before questions are allowed",
    "Reading the kit’s name alone",
    "She can learn about benefits, limits, risks and sharing before she chooses."
   ],
   [
    "What did the FTC’s 2023 case describe?",
    "One company’s data practices",
    "Rules for hiring",
    "A comparison of medicines",
    "The settlement involved alleged problems at one testing company. Practices vary."
   ]
  ],
  [
   [
    "A covered provider shares a result for treatment. Which privacy rule matters?",
    "HIPAA",
    "GINA’s hiring rule",
    "A kit return policy",
    "HIPAA can permit sharing for treatment with another provider."
   ],
   [
    "A business with 40 employees uses DNA to reject an applicant. Which law addresses this?",
    "GINA",
    "A lab retention policy",
    "A health plan’s billing agreement",
    "GINA generally prohibits covered employers from using genetic information in hiring."
   ],
   [
    "Which decision does GINA limit for covered health insurers?",
    "Setting premiums based on genetic information",
    "Storing a cheek swab",
    "Booking a clinic visit",
    "A premium is the price of coverage. GINA restricts using genetic information to set it."
   ],
   [
    "Which falls outside GINA’s health insurance protections?",
    "Life insurance",
    "Health plan eligibility",
    "Health insurance premiums",
    "Life, disability and long-term care insurance fall outside those protections. State laws may add others."
   ],
   [
    "Which question is separate from genetic discrimination?",
    "Does my plan pay for this test?",
    "May a covered employer fire me for this result?",
    "May a covered plan raise my premium based on my genes?",
    "Payment for testing depends on plan benefits. GINA does not guarantee payment."
   ],
   [
    "What can a consumer result do on its own?",
    "Raise questions for a clinician",
    "Replace a medication review",
    "Set a treatment plan",
    "Consumer results need context. They are not a basis to change medicine on their own."
   ]
  ]
 ],
 [
  [
   [
    "A report links a gene difference to a drug. What field studies that link?",
    "Pharmacogenomics",
    "Genetic privacy law",
    "Laboratory storage",
    "Pharmacogenomics studies how genetic differences can affect responses to medicines."
   ],
   [
    "A DNA difference is absent from the report. What should Simone check first?",
    "Did the test look for it?",
    "Did she save the notification?",
    "How soon was the result posted?",
    "An untested difference can’t be ruled out by this report."
   ],
   [
    "What can reduced activation mean for clopidogrel?",
    "Less active medicine is available",
    "More active medicine is always available",
    "The body makes an extra copy of the gene",
    "The body must activate some clopidogrel. Less efficient conversion can mean less active medicine."
   ],
   [
    "Two people share a finding. Why could care still differ?",
    "Their reasons for treatment may differ",
    "The same finding always leads to different care",
    "A finding sets the same plan for both",
    "The reason for treatment and other medicines also matter."
   ],
   [
    "Simone’s sister asks whether the report is also hers. What is accurate?",
    "They may share a finding but can differ",
    "The report applies equally to both",
    "Relatives never share DNA",
    "Biological relatives share only some of their DNA in this example."
   ],
   [
    "What does the message “results are ready” represent here?",
    "A moment Simone is imagining",
    "A decision by the clinician to prescribe",
    "Proof that the test was performed",
    "She is exploring a possible future before giving consent."
   ]
  ],
  [
   [
    "Which item does the clinic send to the lab in this example?",
    "A cheek swab",
    "A completed lab report",
    "An employment decision",
    "The swab collects cells. The lab tests selected parts of the DNA in those cells."
   ],
   [
    "What might help the team later if the swab is gone?",
    "A report already stored in her chart",
    "The discarded swab itself",
    "Only the original kit box",
    "The lab can discard a sample after it sends its findings."
   ],
   [
    "The company confirms it destroyed the sample. What may still exist?",
    "Digital copies of the report",
    "A new swab in the clinic by default",
    "A guarantee that data were erased",
    "A statement about a physical sample does not describe digital copies."
   ],
   [
    "Two tests use identical cheek swabs. Do the same privacy rules necessarily apply?",
    "No, who holds the information matters",
    "Yes, the swab sets the rules",
    "Yes, DNA always falls under HIPAA",
    "HIPAA applies to covered organizations. The collection method alone cannot tell you whether it applies."
   ],
   [
    "Which question gets at consent to sharing?",
    "Who else can receive my information and why?",
    "How soon will my results arrive?",
    "Can my results pick a drug alone?",
    "Understanding who receives information helps a person decide whether to agree."
   ],
   [
    "Why read this particular company’s terms?",
    "Policies for keeping samples can differ",
    "One FTC case set every company’s policy",
    "HIPAA always requires immediate destruction",
    "A specific policy can explain how long a company keeps a sample."
   ]
  ],
  [
   [
    "What information can HIPAA protect at a covered clinic?",
    "Genetic results linked to a patient",
    "Only a patient’s billing address",
    "Only the sealed swab",
    "Identifiable genetic results in covered records count as health information."
   ],
   [
    "Who is generally covered by GINA’s employment rules?",
    "A private employer with 60 workers",
    "Only employers that offer genetic tests",
    "Only the lab that handled the swab",
    "Most employers with 15 or more workers are covered."
   ],
   [
    "What is a health insurance premium?",
    "The price paid for coverage",
    "A report of DNA differences",
    "A request to destroy a swab",
    "GINA limits how covered health insurers use genetic information when setting this price."
   ],
   [
    "Does GINA’s health insurance protection cover disability insurance?",
    "No, state rules may offer other protections",
    "Yes, whenever a clinician orders testing",
    "Yes, if the test is paid for",
    "Disability insurance falls outside GINA’s health insurance provisions."
   ],
   [
    "A plan pays for a test. Can it set premiums based on the genetic finding just because it paid?",
    "No, those are separate issues",
    "Yes, paying removes GINA limits",
    "Only if the swab was at home",
    "Paying a claim and setting a premium based on genetic information are different decisions."
   ],
   [
    "Simone sees a consumer result about a drug. What else matters?",
    "Her medical history and a professional review",
    "Only the name on the kit",
    "Only when she downloaded it",
    "FDA guidance cautions against changing a medicine based only on a consumer test. Health history matters."
   ]
  ]
 ],
 [
  [
   [
    "What is the purpose of this proposed PGx test?",
    "Look for clues about how medicines work for Simone",
    "Find every condition she could have",
    "Give a final diagnosis from a swab",
    "The test focuses on selected differences that matter for some medicines."
   ],
   [
    "What does “selected” mean in this lab report?",
    "The lab checks particular places in DNA",
    "The lab reviews every gene in depth",
    "The test covers every known drug response",
    "The scope depends on which differences the lab tests for."
   ],
   [
    "What role does CYP2C19 play in this example?",
    "It helps convert clopidogrel to an active form",
    "It is the name of the blood clot",
    "It stores test results",
    "The protein helps the body activate some of the medicine."
   ],
   [
    "Why ask about health conditions as well as DNA?",
    "Health history can affect the decision",
    "The DNA report lists every condition",
    "Medical history can change the original swab",
    "A finding is just one part of a care decision."
   ],
   [
    "Why might a result matter to a family member?",
    "Biological relatives share some DNA",
    "Everyone has the same drug response",
    "Relatives receive copies automatically",
    "Sharing some DNA can make a result relevant without predicting another person’s exact response."
   ],
   [
    "What can change how useful a PGx result is?",
    "The evidence for the medicine in question",
    "The size of the sample container",
    "The number of pages in a report",
    "The strength of evidence varies by medicine and by the differences examined."
   ]
  ],
  [
   [
    "Why would a lab need cells from Simone’s cheek?",
    "They contain DNA the lab can check",
    "They already contain her written report",
    "They show who viewed an account",
    "The lab analyzes selected DNA from cells on the swab."
   ],
   [
    "Simone wants to know how long the physical sample will be kept. Who can explain that?",
    "The lab handling it",
    "A future employer",
    "A relative who also took a test",
    "Sample storage is a question for that lab. A clinic can help check its policy."
   ],
   [
    "A service deletes one online report. What might be separate?",
    "Copies already shared elsewhere",
    "A guarantee that the swab was destroyed",
    "Proof that all DNA data were erased",
    "A report can exist in multiple places. Ask which copies the policy covers."
   ],
   [
    "Simone wants to read what her care team received. What can she generally do?",
    "Request her report from the covered clinic",
    "Request only the original swab",
    "Wait until the lab destroys the sample",
    "A patient generally has access to results in covered records used for care decisions."
   ],
   [
    "Which statement shows informed choice?",
    "I can ask what the lab keeps before agreeing.",
    "I have to test because a kit arrived.",
    "The ad alone tells me every privacy term.",
    "Consent involves understanding what may happen and deciding freely."
   ],
   [
    "What question did the 1Health.io case raise?",
    "Did a company keep its data security and deletion promises?",
    "Which medicine prevents clots?",
    "Who qualifies for life insurance?",
    "The FTC settled allegations about a particular company’s promises and practices."
   ]
  ],
  [
   [
    "Does HIPAA stop a covered clinic from ever sharing information for payment?",
    "No, certain disclosures are allowed",
    "Yes, no information can leave the clinic",
    "No, it lets anyone read the chart",
    "HIPAA permits certain uses for payment while protecting identifiable information."
   ],
   [
    "Which decision does GINA generally restrict for an employer it covers?",
    "Firing someone because of a DNA result",
    "Checking qualifications for the job",
    "Choosing the office location",
    "The protection concerns employment decisions based on genetic information."
   ],
   [
    "Which question concerns GINA’s health insurance rules?",
    "Can a covered insurer use my genes to decide eligibility?",
    "Can I read my test report?",
    "How long will the lab keep my sample?",
    "Eligibility means whether someone qualifies for coverage. GINA limits use of genetic information here."
   ],
   [
    "Does GINA cover long-term care insurance under its health insurance rules?",
    "No, that category falls outside",
    "Yes, wherever a test was ordered",
    "Only if the report was mailed",
    "Other protections can vary by state. GINA’s health insurance rules do not cover this category."
   ],
   [
    "Simone asks whether another country has the same rules. What matters?",
    "Which local laws apply",
    "Only the type of swab",
    "Only the lab report date",
    "HIPAA and GINA are U.S. laws. Other places can have different rules."
   ],
   [
    "Which set of questions best fits Simone’s choice?",
    "What could change, who gets the report, and what stays on file?",
    "How do I get a result to choose my medicine for me?",
    "Can I assume that all labs keep the same records?",
    "She can consider potential benefits and how the information and sample will be handled before deciding."
   ]
  ]
 ]
];
export const questions=Object.fromEntries(sections.map((section,j)=>[section,banks.flatMap((bank,b)=>bank[j].map(([question,correct,a,c,rationale],topic)=>{
 const choices=[a,c],answer=(topic+j+b)%3;
 choices.splice(answer,0,correct);
 return {id:'pgx-'+section+'-'+topic+'-'+b,topic,question,choices,answer,rationale,why:[]};
}))]));
