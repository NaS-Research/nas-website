export const lessons=[
 {tab:"The test",title:"One piece of the puzzle",objective:"Explain what a DNA test can tell Simone about a medicine.",
 intro:"Simone’s clinician shows her a cheek swab. The lab can use the cells on it to check a few places in her DNA. Some differences there can affect how her body handles a medicine. The study of that connection is called pharmacogenomics, or PGx.",
 prompt:"Try changing one step in how the body activates a medicine."},
 {tab:"Access",title:"Where does the report go?",objective:"Trace the sample and the report through a clinic and a home test.",
 intro:"“Could I see the same report you see?” Simone asks. If she agrees to this clinic test, the lab sends her care team a report. Later, she sees an ad for a test she could order herself. Both kits use a swab. Does the result follow the same path?",
 prompt:"Switch routes. Then check what happens to each item when one thing is removed."},
 {tab:"U.S. rules",title:"Who can use the result?",objective:"Tell a privacy question from a question about unfair treatment.",
 intro:"Simone wonders whether a rule about sharing her report also covers a hiring decision. In the U.S., two different laws matter here. Start with the person or organization holding the information. Then ask what they want to do with it.",
 prompt:"Match each situation to the law that answers Simone’s question."}
];
export const teaching={
 report:{before:[],after:[
 ["What else belongs in the picture?",["The test covers the DNA differences the lab checks. Even a useful result leaves questions open. Why is the medicine being considered? What other medicines does Simone take? What health conditions does she have?",
 "The evidence is stronger for some medicines than others. And because relatives share some DNA, a finding can sometimes be relevant to family members. Their own results may differ."]],
 ["Simone puts it in her own words",["“So this gives you another piece of the puzzle. It doesn’t pick the medicine for me.”"]]]},
 access:{before:[],after:[
 ["Before saying yes",["Informed consent means understanding what the test is for, what it can and can’t tell you, the possible benefits and risks, and what may happen to the sample and the information. Simone can ask questions and decide whether to go ahead.",
 "At a clinic covered by the U.S. health privacy law called HIPAA, she generally has the right to get a copy of a report kept in the records used to make decisions about her care."]],
 ["What does “delete” mean?",["Many consumer testing companies fall outside HIPAA. Look for what the company keeps, who else can receive it and how to ask for deletion or destruction. Other laws can still apply.",
 "In 2023, the Federal Trade Commission settled allegations that one testing company, 1Health.io, failed to protect sensitive data and misled customers about deletion. The case concerned that company’s practices. Another company may have different terms."]]]},
 protections:{before:[],after:[
 ["Where GINA stops",["Most U.S. employers with at least 15 employees cannot use genetic information to decide whom to hire or fire. Covered health insurers generally cannot use it to decide whether you qualify or how much you pay in premiums.","Life, disability and long-term care insurance fall outside GINA’s health insurance rules. State laws may add protections."]],
 ["Back at the clinic",["Simone still has a choice. She asks, “Before I decide, what could this change about my treatment? Who gets the report? And what happens to the sample afterward?”",
 "Her clinician explains that the lab would send the report to the team. They can check how long the lab keeps the sample. Whether the report changes care depends on the medicine and Simone’s history. Insurance coverage for the test can also vary by plan."]],
 ["A result starts a conversation",["The FDA cautions against starting, stopping or changing medicine on a consumer result alone. A health professional can put it in context. This lesson covers general U.S. examples for education. Other countries have their own rules. It does not provide personal medical or legal advice."]]]}
};
export const course={objectives:lessons.map(l=>l.objective),takeaway:"What might the test explain? Who gets the result? What happens to the sample? Follow each item separately, then ask how each holder may use it.",
debrief:["Simone can take her time","The clinic can explain what it would receive. The lab can explain its sample policy. A home testing company may have different terms. Simone can compare those answers before deciding."]};
export const resources=[["NIH · Understanding informed consent","https://medlineplus.gov/genetics/understanding/testing/informedconsent/"],["FDA · Consumer tests","https://www.fda.gov/medical-devices/in-vitro-diagnostics/direct-consumer-tests"]];
export const sources=[
 ["NHGRI · Pharmacogenomics","https://www.genome.gov/about-genomics/educational-resources/fact-sheets/pharmacogenomics"],
 ["CPIC · CYP2C19 and clopidogrel","https://cpicpgx.org/guidelines/guideline-for-clopidogrel-and-cyp2c19/"],
 ["HHS · Genetic information and HIPAA","https://www.hhs.gov/hipaa/for-professionals/faq/does-hipaa-protect-genetic-information/index.html"],
 ["HHS · Access to lab results","https://www.hhs.gov/hipaa/for-professionals/faq/right-to-access-lab-info/index.html"],
 ["HHS · Sharing for treatment and payment","https://www.hhs.gov/hipaa/for-professionals/privacy/guidance/disclosures-treatment-payment-health-care-operations/index.html"],
 ["EEOC · Genetic information at work","https://www.eeoc.gov/genetic-information-discrimination"],
 ["NHGRI · Genetic discrimination and insurance","https://www.genome.gov/about-genomics/policy-issues/Genetic-Discrimination"],
 ["NHGRI · Genetic privacy","https://www.genome.gov/about-genomics/policy-issues/Privacy"],
 ["National Academies · Consumer DNA testing and privacy","https://www.ncbi.nlm.nih.gov/books/NBK209639/"],
 ["FTC · The 2023 settlement with 1Health.io","https://www.ftc.gov/news-events/news/press-releases/2023/09/ftc-finalizes-order-1healthio-over-charges-it-failed-protect-privacy-security-dna-data-unfairly"]
];
