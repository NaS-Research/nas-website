import {glandQuestions, secretionQuestions, caseQuestions} from "./question-bank.mjs";

export const lessons = [
  {
    tab: "Glands and signals",
    title: "Before the first bite",
    objective: "Locate the three major salivary gland pairs and trace the signal that starts secretion.",
    intro: "At the kitchen counter, Lina cuts a lemon. Her mouth starts to water before she tastes it. Follow the signal from that ordinary moment to the glands around her mouth.",
    prompt: "As you move from cheek to jaw to tongue, find the gland and follow its duct to the mouth.",
  },
  {
    tab: "Acinus and duct",
    title: "How cells make saliva",
    objective: "Trace primary saliva from the acinus into the duct and explain why the fluid becomes more dilute.",
    intro: "Follow one stream of Lina’s saliva backward. At its source sits a cluster of secretory cells. Farther downstream, a duct adjusts the fluid’s composition before it reaches her mouth.",
    prompt: "Compare which way sodium, chloride, and water move in each stage.",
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
        "Saliva is present even at rest. The sight, smell, or thought of food can increase salivation before a bite, and tasting something sour or chewing can further increase it. The brain processes these cues and regulates gland secretion through autonomic nerves.",
        "Think of the glands as stations connected by their own delivery routes. Secretory cells make fluid, and ducts carry it into the mouth. The routes end in different places, even though the fluids mix once they arrive.",
      ]],
    ],
    after: [
      ["One reflex, several glands", [
        "Most saliva comes from the three major pairs. Many minor glands also contribute, and the mix of gland secretions can shift between rest and eating.",
        "Parasympathetic nerves use acetylcholine to stimulate secretion. Acetylcholine carries a message to the cells. The liquid appears when those cells move ions and water into an open space of the gland.",
      ]],
    ],
  },
  "acinus-and-duct": {
    before: [
      ["Start at the acinus", [
        "An acinus is a small cluster of secretory cells arranged around a central space called the lumen. The lumen connects to the duct. Picture a group of rooms opening into a shared hallway. The cells surround the first open space, and the duct carries fluid onward.",
        "Acetylcholine raises calcium inside acinar cells. The rise in calcium opens chloride channels facing the lumen. Chloride moves into the lumen, sodium follows the electrical gradient mainly between cells, and water follows by osmosis. The resulting primary saliva is roughly as concentrated as blood plasma.",
      ]],
    ],
    after: [
      ["The duct edits the fluid", [
        "As primary saliva flows through the duct, duct cells take sodium and chloride back out of the fluid and add bicarbonate. The duct wall lets relatively little water cross, so the loss of salt outweighs the loss of water in the usual comparison with plasma.",
        "Think of the duct as an editing station for a stream: its cells move particular ions between the saliva and the surrounding tissue. They do not simply filter out all solutes or add water to dilute the fluid. Final composition varies with flow rate, so the diagram describes the typical result.",
      ]],
    ],
  },
  "applied-case": {
    before: [
      ["A bite turns into a bolus", [
        "Lina’s dry cracker absorbs saliva as she chews. Moistening and lubrication help the tongue gather the fragments into a soft mass called a bolus, which is easier to swallow.",
        "While that happens, salivary amylase begins breaking down starch. Moistening and enzyme activity happen together, but they are different processes. Saliva can soften food even before much starch has been broken down.",
      ]],
    ],
    after: [
      ["Buffering is a third job", [
        "Bicarbonate helps limit the drop in pH when acids are present. It helps protect conditions in the mouth; it does not digest the starch in the cracker.",
        "Trace the story backward from the bite. The mouth puts the saliva to work. Before it arrives, duct cells change the mix of ions. Before that, acinar cells make the fluid when the nerves signal.",
      ]],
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
  "applied-case": caseQuestions,
};
