export const lessons = [
  {tab:"The signal",title:"Glucose at the cell surface",
    objective:"Trace the separate paths of insulin and glucose after breakfast.",
    intro:"Jordan eats the same breakfast most days. As he digests his toast, starch breaks down into smaller sugars. Glucose enters his blood. Beta cells in his pancreas sense the rise and release a hormone called insulin.",
    prompt:"Two molecules arrive at a muscle cell. Predict which one will cross through a glucose transporter."},
  {tab:"Diabetes",title:"Insulin supply and response",
    objective:"Distinguish making too little insulin from responding less strongly to it.",
    intro:"At the pharmacy, Jordan wonders why his familiar breakfast now comes with a different plan. The pharmacist asks him to imagine a message arriving on a phone. Was the message sent? How strongly did the receiver respond?",
    prompt:"Compare the two patterns. Then match each observation to the process it describes."},
  {tab:"Follow-up",title:"The pharmacy conversation",
    objective:"Connect possible lows, storage and device questions to Jordan’s own plan.",
    intro:"Jordan nods when the pharmacist asks if everything makes sense. Then he pauses. Does the pen he has started using belong in the same place as the unopened one? A yes or no question could have missed that uncertainty.",
    prompt:"Compare two glucose patterns. Then help the pharmacist hear what Jordan understood in his own words."}
];
export const teaching = {
  signal:{before:[],after:[
    ["One signal, two effects",["Picture a train platform. More open exits let people leave faster. Slowing the flow of new arrivals also makes the platform less crowded. In blood, muscle and fat can take up more glucose while the liver releases less. Both effects help bring glucose down after breakfast."]]
  ]},
  response:{before:[],after:[
    ["Why a clinician might use insulin",["In type 1 diabetes the body needs replacement insulin. In type 2, a clinician may use insulin when other medicines have not been enough to reach a person’s glucose goals, or when very high glucose or symptoms call for help. Some diabetes emergencies also involve insulin under medical supervision.","For some people with type 2, insulin is temporary. Others need it longer. A prescription alone can’t tell us which applies to Jordan, or even which type he has."]],
    ["Jordan’s question",["“Does this mean I did something wrong?” The pharmacist explains that even if breakfast stays the same, insulin needs can change. Starting insulin says something about the support his body needs now. It says nothing about how hard he tried."]]
  ]},
  "follow-up":{before:[],after:[
    ["What teach-back reveals",["Teach-back gives the pharmacist a chance to check how clearly they explained the plan. A useful reply names the exact product, connects a possible low with the agreed plan, and brings any unanswered device or timing questions into the open. The details belong to Jordan and his care team."]]
  ]}
};
export const terms = {
  signal:[
    ["Beta cell","A cell in the pancreas that makes and releases insulin."],
    ["Receptor","A protein that recognizes a signal. Insulin binds to the part of its receptor facing outside the cell."],
    ["GLUT4","A glucose transporter in muscle and fat cells. Insulin signaling brings more of these proteins to the cell surface."],
    ["Glucose","A sugar that cells can use for energy. It also travels in blood."]],
  response:[
    ["Insulin supply","How much insulin the pancreas releases."],
    ["Insulin resistance","A weaker biological response to a given insulin signal."],
    ["Hyperglycemia","High blood glucose. A high reading alone does not establish why it happened."]],
  "follow-up":[
    ["Hypoglycemia","Low blood glucose. Shaking, sweating or confusion can occur, but people may notice different signs or none at all."],
    ["In use","A product that has been started. Its storage instructions can differ from those of an unopened product."],
    ["Teach-back","Explaining a plan in your own words so the person teaching can spot anything that needs clarification."]]
};
export const course = {
  objectives:lessons.map(l=>l.objective),
  takeaway:"Insulin signals muscle and fat to take up more glucose and the liver to release less. The reason for using insulin and the daily routine depend on the person.",
  debrief:["Back at the pharmacy","Jordan can explain what insulin does and which details to check with his pharmacist. His plan reflects his needs today. A new prescription is no measure of personal success or failure."]
};
export const resources = [
  ["Type 1 diabetes · NIDDK","https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/type-1-diabetes"],
  ["Type 2 diabetes · NIDDK","https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/type-2-diabetes"],
  ["NaS Drug Library · Insulin glargine example","https://nasresearch.bio/institute/drug-library/insulin-glargine"],
  ["NaS Drug Library · Insulin lispro example","https://nasresearch.bio/institute/drug-library/insulin-lispro"]
];
export const sources = [
  ["ADA · Standards of Care in Diabetes 2027, section 9","https://doi.org/10.2337/dc27-S009"],
  ["NIDDK · Insulin and other diabetes treatments","https://www.niddk.nih.gov/health-information/diabetes/overview/insulin-medicines-treatments"],
  ["Petersen and Shulman · Mechanisms of insulin action and insulin resistance","https://pmc.ncbi.nlm.nih.gov/articles/PMC6170977/"],
  ["GLUT4 at the muscle cell surface · Microscopy study","https://pmc.ncbi.nlm.nih.gov/articles/PMC209359/"],
  ["Diabetes UK · Changing insulin needs and weight gain","https://www.diabetes.org.uk/about-diabetes/looking-after-diabetes/treatments/insulin/type-2-diabetes"],
  ["CDC · Low blood glucose and possible symptoms","https://www.cdc.gov/diabetes/about/low-blood-sugar-hypoglycemia.html"],
  ["CDC · Diabetic ketoacidosis and hospital care","https://www.cdc.gov/diabetes/about/diabetic-ketoacidosis.html"],
  ["FDA · One insulin glargine pen label, storage table. Instructions vary by product.","https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/761412Orig1s000lbl.pdf#page=61"],
  ["AHRQ · Teach-back","https://www.ahrq.gov/teamstepps-program/curriculum/communication/tools/teachback.html"]
];
