import {airwayNarrowing, receptorSignaling, appliedCase} from "./question-bank.mjs";

export const lessons = [
  {
    title: "What narrows the airway?",
    tab: "Airway narrowing",
    objective: "Trace air to a bronchiole and explain how muscle tightening, swelling and mucus affect airflow.",
    intro: "Halfway through carrying groceries upstairs, Maya pauses. She hears a wheeze as she breathes out and feels like she has to work harder for each breath. Before she reaches for her prescribed inhaler, follow one breath into a small airway and see where the space went.",
    prompt: "Look for three separate changes in the same airway. Which one could loosen quickly?",
  },
  {
    title: "Follow the signal.",
    tab: "Receptor signaling",
    objective: "Trace the β₂ signal from receptor activation to airway smooth muscle relaxation.",
    intro: "Maya uses her prescribed albuterol. Imagine following some of that spray to the wall of one narrowed airway. The drug reaches a smooth muscle cell, where a signal begins that can loosen the muscle around the airway.",
    prompt: "Follow each step from the cell surface to the muscle’s response.",
  },
  {
    title: "What does relief tell you?",
    tab: "Applied case",
    objective: "Interpret symptom relief and distinguish expected effects from urgent worsening.",
    intro: "Back on the stairs, Maya notices that breathing feels easier. Her hands feel a little shaky. Over the following week, she reaches for her reliever more often than usual. What can the relief on the stairs tell her, and what does the pattern over the week add?",
    prompt: "Explain what likely changed in Maya’s airway and why her recent pattern matters.",
  },
];

export const teaching = {
  "airway-narrowing": {
    before: [
      ["Follow the air to a bronchiole", [
        "On a breath in, air passes through the trachea into the main bronchi. These tubes divide into smaller bronchi and then into bronchioles. At the far end of the branching system, air reaches the alveoli, where oxygen and carbon dioxide move between air and blood.",
        "Zoom in on one of Maya’s bronchioles. Its open center is the lumen. A lining faces the air, and smooth muscle wraps around the wall. Picture the muscle as a drawstring around a soft tube. Tighten the drawstring and the opening gets smaller. In the airway, that muscle tightening is called bronchospasm.",
      ]],
    ],
    after: [
      ["How three changes narrow the same opening", [
        "The drawstring explains one part of Maya’s flare. Inflammatory swelling takes up space as the lining thickens inward. Mucus can also collect inside the opening itself. Now imagine loosening the drawstring while both of those changes are still present. There can be more room for air even though the airway is still affected by the flare.",
        "A narrower opening offers more resistance to airflow. Given the same pressure difference, less air can get through a narrowed airway. Across many branches, that can make breathing feel harder and can contribute to wheezing. This comparison shows one branch so you can see what changed at the wall and in the lumen.",
      ]],
      ["Predict what happens after albuterol", [
        "A friend tells Maya that albuterol will clear whatever is blocking the airway. Picture the cross-section just before the medicine acts. What should change first? What would you expect to still see at the lining and inside the opening?",
      ], "Albuterol relaxes the muscle. The lumen can widen and air can move more easily even while the lining is still swollen and mucus is still present. This widening is bronchodilation."],
    ],
  },
  "receptor-signaling": {
    before: [
      ["From inhaler to muscle cell", [
        "A metered-dose inhaler releases a measured spray of small aerosol droplets. Some of the medication deposits along the airways, where albuterol can reach β₂ adrenergic receptors on smooth muscle cells.",
        "An agonist activates a receptor. Albuterol is a short-acting β₂ agonist, or SABA. Think of the cell response as a relay. The β₂ receptor receives the signal at the surface, Gs passes it to an enzyme, and the enzyme makes cAMP, a messenger inside the cell. Each step passes on the signal that started when Maya inhaled the medicine.",
      ]],
    ],
    after: [
      ["Connect the signal to the wider opening", [
        "As cAMP increases, it activates PKA. PKA changes the activity of proteins that help the muscle contract. The resulting drop in muscle tension lets the airway opening widen. The widening is the visible result of a signal that began at a receptor.",
        "The target helps explain the effect, and where the drug travels helps explain the side effects. β₂ receptors occur outside the airway too. Some inhaled albuterol can reach the circulation, where it can contribute to effects such as tremor or a faster heartbeat.",
      ]],
      ["Check the chain in your own words", [
        "Tell the story of that puff from the cell’s point of view. Start where albuterol meets the β₂ receptor, then explain who passes the signal, where the messenger comes from, and what the muscle does at the end.",
      ], "Adenylyl cyclase makes cAMP. The rise in cAMP activates PKA. PKA helps reduce contraction, which allows the airway smooth muscle to relax."],
    ],
  },
  "applied-case": {
    before: [
      ["Separate relief from asthma control", [
        "Return to the drawstring. Loosening it gives Maya’s breath more room without clearing the material inside the tube. The relief on the stairs is consistent with muscle relaxation. It gives her no direct measure of the inflammation in the lining or of asthma control over the following week.",
        "A reliever helps ease symptoms promptly. An inhaled corticosteroid addresses airway inflammation. Some prescribed inhalers combine anti-inflammatory and reliever medication. The appropriate plan depends on the person’s clinical assessment and prescribed treatment.",
      ]],
    ],
    after: [
      ["Put the timing in context", [
        "A mild tremor or a brief increase in heart rate can occur after albuterol. With higher exposure, potassium can temporarily move from the blood into cells. These effects reflect activity outside the airways.",
        "More frequent reliever use, symptoms that return sooner or less relief than usual can signal worsening control and warrant an asthma-plan review. Breathing that suddenly worsens right after a dose is an urgent situation. One possible cause is paradoxical bronchospasm.",
      ]],
      ["Practice explaining what changed", [
        "In two sentences, explain what likely made Maya’s breathing easier and why the pattern over the following week still matters. Then consider how your interpretation would change if her breathing had suddenly become harder right after the dose.",
      ], "The first response is consistent with airway muscle relaxation. It gives no direct measure of inflammation or ongoing control. More frequent symptoms call for plan review, while immediate worsening after a dose calls for urgent medical attention."],
    ],
  },
};

export const airwayStates = [
  {id: "open", label: "Open airway", description: "The wall surrounds a clear lumen. Air can move through the open center."},
  {id: "muscle", label: "Tightened muscle", description: "Smooth muscle draws the airway wall inward. The central opening gets smaller."},
  {id: "swelling", label: "Swollen lining", description: "Inflammation thickens the lining toward the lumen, leaving less room for air."},
  {id: "mucus", label: "Mucus buildup", description: "Mucus occupies part of the lumen. The open space becomes smaller and irregular."},
  {id: "flare", label: "During a flare", description: "In this example muscle tightening, swelling and mucus all reduce the opening."},
  {id: "relief", label: "After albuterol", description: "The muscle relaxes and the central opening becomes wider. Swelling and mucus are still present in this example."},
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

export const caseTimeline = [
  {
    label: "A few minutes later",
    observation: "Maya breathes more easily.",
    prompt: "What most likely changed in her airway?",
    interpretation: "Bronchodilation can explain the relief. The medicine can relax the muscle even while inflammation persists.",
  },
  {
    label: "Over the next week",
    observation: "Maya reaches for her inhaler more often.",
    prompt: "What does this pattern add to the earlier relief?",
    interpretation: "Increased use can signal worsening control. The pattern is a reason to review her asthma plan with her clinician.",
  },
  {
    label: "If breathing worsens right away",
    observation: "Imagine breathing suddenly becomes harder just after a dose.",
    prompt: "Which timing clue changes the urgency?",
    interpretation: "Sudden worsening immediately after inhalation can indicate paradoxical bronchospasm and needs urgent medical attention.",
  },
];

export const film = {
  id: "0Yu1mqsOpwQ",
  title: "How Albuterol Opens Your Airways",
  transcript: [
    "When people say a rescue inhaler “opens the lungs,” what exactly opens? It’s not the whole lung. Albuterol acts on the tiny tubes that carry air through it. To see why that helps, let’s follow one of those tubes.",
    "Think of the airway as a soft tube with a band of muscle around it. During an asthma flare, the lining can swell. Mucus can take up space inside the tube. And the muscle can tighten, like a drawstring around the outside. Those are three different changes, and each can leave less room for air. That squeeze from the muscle is called bronchospasm. It’s the part albuterol can relieve quickly.",
    "A puff carries tiny droplets of medication into the airways. On the muscle cells there’s a target called a beta-two receptor. Albuterol acts as an agonist. That means it turns the receptor on. And because it works for a limited time, it’s called a short-acting beta-two agonist, or SABA.",
    "Now zoom in on one muscle cell. The receptor sits in its outer membrane. When albuterol activates it, a protein called G-s relays the signal to an enzyme called adenylyl cyclase. That enzyme makes cyclic AMP, a messenger inside the cell. Cyclic AMP switches on protein kinase A, which helps dial down the machinery that makes the muscle contract.",
    "Pull back to the same tube. The drawstring loosens and the opening gets wider. The swollen lining and mucus don’t suddenly disappear. Yet air has a wider path. That difference is bronchodilation.",
    "Those receptors also exist outside the airways. Most of the medicine is meant to act locally, but some reaches the rest of the body. That’s why someone may notice shaky hands or a fast or pounding heartbeat after a puff. At higher or repeated doses, albuterol can also shift potassium from the blood into cells, so the level in the blood can temporarily fall.",
    "The rare effect to recognize is the opposite of what we just watched: breathing gets worse right after the dose. That’s called paradoxical bronchospasm, and it needs urgent medical attention.",
    "So when albuterol helps someone breathe, it tells us the muscle relaxed. It doesn’t tell us the underlying inflammation went away. Medicines that treat that inflammation do a different job. Needing a rescue inhaler more often than usual, or finding that it doesn’t give the relief it used to, is a reason to get the asthma plan reviewed. The take-home: albuterol opens the airway. It doesn’t treat the underlying inflammation.",
  ],
};

export const sources = [
  ["NHLBI · What happens during an asthma attack", "https://www.nhlbi.nih.gov/health/asthma/attacks"],
  ["DailyMed · Ventolin HFA prescribing information", "https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=2ed73618-be3a-4331-9509-6401258f791f&type=display"],
  ["Global Initiative for Asthma · Reports and guidance", "https://ginasthma.org/reports/"],
  ["NCBI Bookshelf · Beta₂-agonist mechanism", "https://www.ncbi.nlm.nih.gov/books/NBK542249/"],
];

const multipleChoice = (id, question, choices, answer, rationale) =>
  ({id, question, choices, answer, rationale, why: []});

function bankQuestions(prefix, groups) {
  let number = 0;
  return groups.flatMap(({rationale, items}) => items.map(([question, correct, ...distractors]) => {
    const answer = number % (distractors.length + 1);
    distractors.splice(answer, 0, correct);
    return multipleChoice(`alb-${prefix}-${++number}`, question, distractors, answer, rationale);
  }));
}

export const questions = {
  "airway-narrowing": [
    ...bankQuestions("air", airwayNarrowing),
    multipleChoice("alb-muscle", "Which change is bronchospasm?", ["Swelling of the lining", "Tightening of airway smooth muscle", "Mucus collecting inside the airway"], 1, "Bronchospasm is contraction of the smooth muscle around the airway. Swelling and mucus can also narrow the opening through different mechanisms."),
    multipleChoice("alb-lumen", "After the muscle relaxes, what can still take up space in the airway?", ["Only the muscle", "Only air", "Swollen lining and mucus"], 2, "Muscle relaxation widens the airway even when the lining remains swollen or mucus remains inside."),
    multipleChoice("alb-dilation", "What does bronchodilation describe?", ["A wider airway opening", "A drop in mucus production", "A complete end to airway inflammation"], 0, "Bronchodilation means the airway widens. It describes the change in its opening."),
  ],
  "receptor-signaling": [
    ...bankQuestions("signal", receptorSignaling),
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
    ...bankQuestions("case", appliedCase),
    multipleChoice("alb-relief", "What best explains Maya’s easier breathing?", ["Her airway smooth muscle relaxed", "All her airway mucus disappeared", "Her airway inflammation ended"], 0, "Wider airways explain the relief. The response alone does not show whether inflammation or mucus has changed."),
    multipleChoice("alb-tremor", "Which effect can occur when some of the medicine acts outside the airways?", ["Thickening of the airway lining", "Shaky hands or a faster heartbeat", "A sustained rise in blood potassium"], 1, "Tremor and a faster heartbeat can occur with albuterol. With higher exposure, potassium can temporarily shift from blood into cells."),
    multipleChoice("alb-more-often", "What does needing relief more often suggest?", ["The underlying inflammation has resolved", "Tremor proves the asthma is controlled", "The asthma plan needs review"], 2, "Increased reliever use or less relief than usual can signal worsening asthma control and warrants clinical review."),
    multipleChoice("alb-immediate-worsening", "Which response right after a dose needs urgent medical attention?", ["Breathing suddenly becomes harder", "Breathing becomes easier", "A brief mild hand tremor with breathing relief"], 0, "Immediate worsening can indicate paradoxical bronchospasm, a serious narrowing of the airways after inhalation."),
  ],
};
