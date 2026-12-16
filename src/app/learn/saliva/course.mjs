import {glandQuestions, secretionQuestions, ductQuestions, caseQuestions} from "./question-bank.mjs";

export const lessons = [
  {
    tab: "Glands and signals",
    title: "Before the first bite",
    objective: "Locate the three major salivary gland pairs and trace the signal that starts secretion.",
    intro: "At the kitchen counter, Lina cuts a lemon. Her mouth starts to water before she tastes it. Follow the signal from that ordinary moment to the glands around her mouth.",
    prompt: "As you move from cheek to jaw to tongue, find the gland and follow its duct to the mouth.",
  },
  {
    tab: "Acinar secretion",
    title: "How cells make saliva",
    objective: "Trace the signal from acetylcholine to the movement of chloride, sodium, and water into the acinar lumen.",
    intro: "Follow one stream of Lina’s saliva back to its source. At the end of a tiny duct is an acinus, a cluster of cells arranged around a space just big enough to receive a new drop.",
    prompt: "Follow the signal step by step, then explain why water flows into the lumen.",
  },
  {
    tab: "Duct modification",
    title: "Why finished saliva is more dilute",
    objective: "Predict how salt and water movement through the duct changes the concentration of saliva.",
    intro: "Lina’s acini have made primary saliva. The next stop is the duct, where cells change the mix of ions as the same stream flows toward her mouth.",
    prompt: "Compare the fluid before and after the duct. Then try changing what happens to the water.",
  },
  {
    tab: "Applied case",
    title: "What saliva does for a bite",
    objective: "Use the gland-to-mouth pathway to explain moistening, starch digestion, and acid buffering.",
    intro: "Lina tastes the lemon, then takes a bite of a dry cracker. She notices the cracker softens before she swallows. One fluid is doing several jobs.",
    prompt: "Separate the physical changes in the cracker from the chemical changes taking place in her mouth.",
  },
];

export const glands = [
  ["Parotid", "Near the ear", "The paired parotid glands sit in front of and beneath the ears. The parotid duct crosses the cheek and opens inside the cheek near an upper second molar."],
  ["Submandibular", "Beneath the jaw", "The paired submandibular glands sit beneath the lower jaw. Their ducts open at small elevations on either side of the fold beneath the tongue."],
  ["Sublingual", "Beneath the tongue", "The paired sublingual glands lie in the floor of the mouth beneath the tongue. Most of their small ducts open along the sublingual fold."],
];

export const teaching = {
  "glands-and-signals": {
    before: [
      ["Why the mouth can water before tasting", [
        "Even at rest, your glands make saliva. Seeing or smelling food can increase the flow. Your brain sends the message through autonomic nerves, and chewing or tasting something sour can strengthen the response.",
        "Each gland has its own delivery route. Secretory cells make the fluid, and ducts carry it to different openings in the mouth.",
      ]],
    ],
    after: [
      ["One reflex, several glands", [
        "The three major pairs supply most saliva. Minor glands contribute too, and the mix shifts as you eat.",
        "Parasympathetic nerves release acetylcholine. How does that message turn into a drop of fluid?",
      ]],
    ],
  },
  "acinus-and-duct": {
    before: [
      ["Start at the acinus", [
        "Picture several rooms opening onto a shared hallway. The rooms are secretory cells. The space they empty into is the lumen, which leads into the duct.",
      ]],
    ],
    after: [
      ["The first fluid", [
        "The first fluid is called primary saliva. It’s roughly as concentrated as blood plasma. The duct changes that balance next.",
      ]],
    ],
  },
  "duct-modification": {
    before: [
      ["The duct edits the fluid", [
        "Duct cells take back sodium and chloride and add bicarbonate. Very little water crosses the duct wall. What does that do to the salt left in each drop?",
      ]],
    ],
    after: [
      ["Compare salt with water", [
        "Even with added bicarbonate, finished saliva is usually more dilute than plasma. At faster flow rates, the duct has less time to remove salt, so saliva generally stays closer to its starting concentration.",
      ]],
    ],
  },
  "applied-case": {
    before: [
      ["A bite turns into a bolus", [
        "Saliva helps the tongue gather crumbs into a soft mass called a bolus. At the same time, an enzyme called amylase starts cutting long starch molecules into smaller pieces.",
      ]],
    ],
    after: [
      ["What did Lina actually notice?", [
        "Water helps the crumbs stick together, amylase breaks down starch, and bicarbonate helps limit the fall in pH. Which of these can you infer from the cracker feeling softer?",
      ], "Softness is evidence of moistening. It cannot tell you how much starch broke down or how far the pH fell."],
    ],
  },
};

export const course = {
  objectives: lessons.map(lesson => lesson.objective),
  takeaway: "The acinus makes the fluid, the duct changes it, and the mouth uses it to moisten food, begin starch digestion, and buffer acids.",
  debrief: ["Put the bite together", "Water and lubrication make a bolus easier to form. Amylase begins starch digestion. Bicarbonate buffers acids. A single fluid supports all three jobs because it carries water, enzymes, and dissolved ions."],
};

export const film = {
  id: "-jqoP37dLeQ",
  cover: {src: "https://i.ytimg.com/vi/-jqoP37dLeQ/hq720.jpg", width: 1280, height: 720},
  title: "How Your Body Makes Saliva",
  runtime: "2:06",
  prompt: "Watch for three changes in scale as the film moves from the whole glands to the acinus, then into the duct.",
  transcript: [
    "Think about biting into a lemon. You haven’t taken a bite, but your mouth may already be watering. Your brain can start the digestive process before food even reaches your mouth.",
    "Most saliva comes from three pairs of glands. The parotid glands sit near your ears. The submandibular glands sit beneath your jaw, and the sublingual glands sit beneath your tongue. Each sends saliva into the mouth through small tubes called ducts.",
    "At the end of a duct, a cluster of cells forms an acinus. Parasympathetic nerves release acetylcholine. That raises calcium inside the acinar cells and opens chloride channels. Chloride moves into the lumen, the tiny space at the center. Sodium follows the electrical gradient, and water follows by osmosis. That makes primary saliva.",
    "Duct cells take back sodium and chloride and add bicarbonate. The duct lets little water cross, so the saliva reaching your mouth is usually more dilute than blood plasma.",
    "Now take that bite. Saliva moistens the food so your tongue can gather it into a soft mass you can swallow. An enzyme called amylase starts breaking down starch, and bicarbonate helps buffer acids in your mouth. That’s the route: the acinus makes the fluid, the duct changes it, and the mouth puts it to work."
  ],
};

export const sources = [
  ["Proctor · The physiology of salivary secretion", "https://pubmed.ncbi.nlm.nih.gov/26662479/"],
  ["Cleveland Clinic · Saliva", "https://my.clevelandclinic.org/health/body/saliva"],
  ["Cleveland Clinic · Parotid glands", "https://my.clevelandclinic.org/health/body/23232-parotid-gland"],
];

export const questions = {
  "glands-and-signals": glandQuestions,
  "acinus-and-duct": secretionQuestions,
  "duct-modification": ductQuestions,
  "applied-case": caseQuestions,
};
