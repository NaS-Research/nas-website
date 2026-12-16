export const lessons = [
  {
    title: "What narrows the airway?",
    tab: "Airway narrowing",
    objective: "Distinguish tightened muscle, swelling and mucus in a narrowed airway.",
    intro: "An airway has an open center called the lumen. During an asthma flare, smooth muscle can tighten around the airway, the lining can swell inward, and mucus can occupy part of the lumen. Each can limit the space for air.",
    prompt: "Compare the same airway before and after its muscle relaxes.",
  },
  {
    title: "Follow the signal.",
    tab: "Receptor signaling",
    objective: "Trace the β₂ signal from receptor activation to airway smooth muscle relaxation.",
    intro: "Inhaled albuterol reaches the airways and activates β₂ receptors on smooth muscle cells. An agonist activates a receptor. Albuterol is a short-acting β₂ agonist, often shortened to SABA.",
    prompt: "Follow each step from the cell surface to the muscle’s response.",
  },
  {
    title: "What does relief tell you?",
    tab: "Applied case",
    objective: "Interpret symptom relief and distinguish expected effects from urgent worsening.",
    intro: "Maya uses her prescribed albuterol for wheezing and soon finds it easier to breathe. Her hands feel slightly shaky. Over the following week she notices that she needs her reliever more often than usual.",
    prompt: "Explain what likely changed in Maya’s airway and why her recent pattern matters.",
  },
];

export const course = {
  objectives: lessons.map(lesson => lesson.objective),
  takeaway: "Albuterol activates β₂ receptors and relaxes airway smooth muscle, giving air more space to move. Easier breathing alone cannot show whether airway inflammation has improved.",
  debrief: ["Put the findings together", "Relaxed smooth muscle can explain Maya’s relief even while swelling and mucus persist. Mild tremor can occur after albuterol. An increasing need for relief warrants a review of her asthma plan. Immediate worsening after a dose is a different pattern and needs urgent medical attention."],
};

export const signals = [
  ["β₂ receptor", "Albuterol activates the β₂ receptor on the airway smooth muscle cell membrane."],
  ["Gs protein", "The activated receptor signals through Gs, a protein on the inside of the membrane."],
  ["Adenylyl cyclase", "Gs stimulates this enzyme to make more cyclic AMP."],
  ["Cyclic AMP", "Cyclic AMP (cAMP) carries the signal inside the cell and activates protein kinase A."],
  ["Protein kinase A", "Protein kinase A (PKA) helps reduce the activity of the machinery that contracts the muscle. The airway can widen."],
];

export const filmText = [
  "A narrowed airway can have three changes at once. Its smooth muscle can tighten, its lining can swell and mucus can take up room inside it. Albuterol quickly targets the tightening, which is called bronchospasm.",
  "Albuterol activates β₂ receptors on airway smooth muscle. The receptor signals through Gs to adenylyl cyclase. This enzyme makes cyclic AMP, which activates protein kinase A. The pathway reduces the muscle’s tendency to contract.",
  "As the muscle relaxes, the opening widens. That is bronchodilation. Swelling and mucus may still be present. Easier airflow by itself gives no measure of how much inflammation remains.",
  "Some inhaled albuterol reaches the rest of the body. Tremor or a fast heartbeat can occur. A temporary drop in blood potassium is possible, particularly with higher exposure. Breathing that worsens immediately after a dose can indicate paradoxical bronchospasm and needs urgent medical attention. Needing relief more often or getting less relief calls for a review of the asthma plan.",
];

export const sources = [
  ["DailyMed · Ventolin HFA prescribing information", "https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=2ed73618-be3a-4331-9509-6401258f791f&type=display"],
  ["Global Initiative for Asthma · Reports and guidance", "https://ginasthma.org/reports/"],
  ["NCBI Bookshelf · Beta₂-agonist mechanism", "https://www.ncbi.nlm.nih.gov/books/NBK542249/"],
];

const multipleChoice = (id, question, choices, answer, rationale) =>
  ({id, question, choices, answer, rationale, why: []});

export const questions = {
  "airway-narrowing": [
    multipleChoice("alb-muscle", "Which change is bronchospasm?", ["Swelling of the lining", "Tightening of airway smooth muscle", "Mucus collecting inside the airway"], 1, "Bronchospasm is contraction of the smooth muscle around the airway. Swelling and mucus can also narrow the opening through different mechanisms."),
    multipleChoice("alb-lumen", "After the muscle relaxes, what can still take up space in the airway?", ["Only the muscle", "Only air", "Swollen lining and mucus"], 2, "Muscle relaxation widens the airway even when the lining remains swollen or mucus remains inside."),
    multipleChoice("alb-dilation", "What does bronchodilation describe?", ["A wider airway opening", "A drop in mucus production", "A complete end to airway inflammation"], 0, "Bronchodilation means the airway widens. It describes the change in its opening."),
  ],
  "receptor-signaling": [
    multipleChoice("alb-agonist", "Why is albuterol called a β₂ agonist?", ["It removes β₂ receptors", "It activates β₂ receptors", "It blocks β₂ receptors"], 1, "An agonist activates a receptor. In airway smooth muscle, activating β₂ receptors initiates signaling that promotes relaxation."),
    {
      ...multipleChoice("alb-order", "Put the signaling steps in order after albuterol reaches the cell.", ["Correct order", "Other order"], 0, "The receptor signals through Gs to adenylyl cyclase. Cyclic AMP then activates protein kinase A."),
      kind: "order",
      steps: ["Cyclic AMP activates protein kinase A", "Albuterol activates the β₂ receptor", "Adenylyl cyclase makes cyclic AMP", "Gs stimulates adenylyl cyclase"],
      correct: [1, 3, 2, 0],
    },
    multipleChoice("alb-cyclic-amp", "Which molecule carries the signal from adenylyl cyclase to protein kinase A?", ["Potassium", "Albuterol", "Cyclic AMP"], 2, "Adenylyl cyclase produces cyclic AMP inside the cell. Cyclic AMP then activates protein kinase A."),
  ],
  "applied-case": [
    multipleChoice("alb-relief", "What best explains Maya’s easier breathing?", ["Her airway smooth muscle relaxed", "All her airway mucus disappeared", "Her airway inflammation ended"], 0, "Wider airways explain the relief. The response alone does not show whether inflammation or mucus has changed."),
    multipleChoice("alb-tremor", "Which effect can occur when some of the medicine acts outside the airways?", ["Thickening of the airway lining", "Shaky hands or a faster heartbeat", "A sustained rise in blood potassium"], 1, "Tremor and a faster heartbeat can occur with albuterol. With higher exposure, potassium can temporarily shift from blood into cells."),
    multipleChoice("alb-more-often", "What does needing relief more often suggest?", ["The underlying inflammation has resolved", "Tremor proves the asthma is controlled", "The asthma plan needs review"], 2, "Increased reliever use or less relief than usual can signal worsening asthma control and warrants clinical review."),
    multipleChoice("alb-immediate-worsening", "Which response right after a dose needs urgent medical attention?", ["Breathing suddenly becomes harder", "Breathing becomes easier", "A brief mild hand tremor with breathing relief"], 0, "Immediate worsening can indicate paradoxical bronchospasm, a serious narrowing of the airways after inhalation."),
  ],
};
