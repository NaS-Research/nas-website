export const films = {
  tree: {topic: "anatomy", lesson: "airways", inline: true, format: "Film", languages: ["English"], id: "dzYbrbnu4lc", title: "The Hidden Tree Behind Every Breath", length: "3:15"},
  lungs: {topic: "anatomy", lesson: "airways", inline: true, format: "Film", languages: ["English"], id: "kxq-MxuYT0E", length: "3:18", title: "Meet Your Lungs: Shape, Position and the Airways That Connect Them"},
  asthma1: {topic: "disease", lesson: "case", format: "Film", languages: ["English"], id: "28zwXoBpzsw", title: "Asthma Track 1: AIR-only, MART and Inhaler Options | GINA 2026"},
  asthma2: {topic: "disease", lesson: "case", format: "Film", languages: ["English"], id: "QtJ11zS1uHQ", title: "Asthma Track 2: Relievers, Controllers and ICS–SABA | GINA 2026"},
};
export const watch = (film, seconds = 0) => "https://www.youtube.com/watch?v=" + film.id + (seconds > 0 ? "&t=" + seconds + "s" : "");
export const classes = {
  school: {
    lead: "At the top of the stairs, you take a deeper breath. Follow it from your windpipe to the blood that carries oxygen to your muscles.",
    time: "12–15 min",
    objectives: [
      "Trace air from the nose or mouth to a tiny air sac.",
      "Predict which way air moves when the diaphragm drops.",
      "Explain how oxygen enters blood and carbon dioxide leaves it.",
      "Connect a deeper breath on the stairs to the work your muscles do.",
    ],
    headings: ["From one tube to many", "What pulls air in?", "Two gases cross paths", "At the top of the stairs"],
    intro: [
      "Air enters through your nose or mouth, passes through your throat and voice box, then enters the trachea, or windpipe. Its branches bring fresh air deep into both lungs.",
      "The diaphragm is a dome of muscle under your lungs. When it tightens, it moves down. Your rib cage also lifts and widens. Your lungs expand, the pressure inside them briefly drops, and air flows in.",
      "An alveolus is one tiny air sac. A capillary is a tiny blood vessel pressed close to it. A thin wall separates air and blood. Individual gas molecules can cross it.",
      "Maya walks up three flights of stairs. Her leg muscles use more oxygen and make more carbon dioxide than they did at her desk. Her breaths grow deeper. A minute after she sits down, they begin to settle.",
    ],
    prompts: ["Watch for the spot where one airway becomes two.", "Find the moment when the lungs are fullest. Is air still flowing in?", "Switch gases. Which one travels back out when you exhale?", "Follow the oxygen to a muscle, then bring the waste gas back."],
    debrief: ["Back to the stairs", "One deeper breath brings more fresh air to Maya’s air sacs. Oxygen crosses into her blood, travels through the heart and reaches her working legs. Carbon dioxide takes the reverse trip. As her muscles do less work, they make less carbon dioxide and her breathing settles."],
    takeaway: "Your diaphragm helps bring fresh air to the sacs. Blood picks up oxygen there and carries carbon dioxide back for the trip out.",
  },
  undergraduate: {
    lead: "Two people move six liters of air each minute. Does the same amount reach their gas-exchanging surfaces? Trace a breath to find out.",
    time: "16–20 min",
    objectives: [
      "Locate the transition from conducting to respiratory airways.",
      "Use a pressure difference to predict flow and calculate alveolar ventilation.",
      "Compare the partial-pressure gradients for oxygen and carbon dioxide.",
      "Explain why equal minute ventilation can deliver different amounts of fresh gas.",
    ],
    headings: ["Where conduction ends", "Pressure drives flow", "One barrier, two gradients", "The same six liters"],
    intro: [
      "The conducting zone warms, humidifies and distributes air. It runs from the nose or mouth through the terminal bronchioles. Gas exchange begins where alveoli first appear on respiratory bronchioles and continues through alveolar ducts and sacs.",
      "As the diaphragm contracts, the thorax expands. The pleural layers couple the lungs to the moving chest wall. Alveolar pressure falls below atmospheric pressure, bringing air in. During quiet exhalation the muscles relax and elastic recoil raises alveolar pressure above ambient.",
      "Bulk airflow depends on a total pressure difference. Across the alveolar wall, each gas diffuses down its own partial-pressure gradient. Partial pressure is the contribution of one gas to the total pressure of a mixture.",
      "In a physiology lab, both breathing patterns move 6 L of air per minute. Pattern A is 12 breaths of 500 mL. Pattern B is 24 breaths of 250 mL. Assume 150 mL of physiological dead space with each breath and the same rate of carbon dioxide production.",
    ],
    prompts: ["Listen for how main, lobar and segmental bronchi are named.", "Compare mid-inhalation with the end of inhalation. Then change breath size.", "Read the pressures before switching gases. Which gradient is larger?", "Calculate the fresh volume per breath before multiplying by breaths per minute."],
    debrief: ["Where did the other 1.8 liters go?", "The 150 mL of dead space takes 30% of each 500 mL breath, but 60% of each 250 mL breath. At the same total ventilation, pattern B uses another 1.8 L/min on dead space. Less fresh gas reaches exchange surfaces. With unchanged CO₂ production, the new steady-state CO₂ pressure is higher."],
    takeaway: "Breath size and rate determine total ventilation. Subtract dead space from each breath to estimate how much fresh gas reaches exchanging regions.",
  },
  graduate: {
    lead: "A patient feels breathless on stairs despite a reassuring oxygen reading at rest. Separate the mechanics of emptying a lung from its ability to transfer gas.",
    time: "20–25 min",
    objectives: [
      "Distinguish smooth muscle constriction from airway inflammation.",
      "Relate expiratory time and recoil to gas trapping in a simplified lung unit.",
      "Predict how uneven ventilation and perfusion affect gas exchange.",
      "Distinguish exertional hyperinflation from impaired gas transfer in COPD.",
    ],
    headings: ["A branch can narrow", "When time runs short", "Match air to blood", "Breathless on exertion"],
    intro: [
      "Branching distributes flow to regional lung units. Airway smooth muscle contraction, wall edema and mucus can each narrow a lumen. In asthma, relaxing the smooth muscle widens the airway and can ease airflow while inflammatory activity persists.",
      "During quiet inspiration, expansion lowers alveolar pressure below atmospheric pressure. Passive recoil reverses that gradient during expiration. In emphysema, reduced recoil lowers the driving pressure and loss of alveolar attachments makes small airways more prone to narrowing as the lungs empty.",
      "A region needs both fresh alveolar ventilation (V̇A) and capillary perfusion (Q̇). When a poorly ventilated region still receives blood, its low V̇A/Q̇ can reduce oxygenation. A well-ventilated region with little blood flow wastes ventilation.",
      "An adult with chronic obstructive pulmonary disease (COPD) and emphysema reports breathlessness on stairs. Resting oxygen saturation is 96%. During exercise, expiration shortens and inspiratory capacity falls. Assume total lung capacity stays roughly constant over this interval.",
    ],
    prompts: ["Trace a branch to its territory. What changes downstream if that branch narrows?", "First locate outward flow. Then compare how much of a breath remains at the next inspiration.", "Reduce air delivery or blood flow to one unit. Which change wastes ventilation?", "Interpret the change in operating lung volume, then separate mechanics from gas transfer."],
    debrief: ["Putting the readings together", "With total lung capacity stable, a fall in inspiratory capacity points to a rise in end-expiratory volume. Shorter expiration and slow emptying make dynamic hyperinflation plausible. The 96% resting saturation cannot show this change during exercise. Lung volumes address the mechanical question. Diffusing capacity addresses the separate question of gas transfer."],
    takeaway: "Less time to exhale can increase the volume left at the end of expiration. A resting saturation alone cannot tell you how much inspiratory capacity remains during activity.",
  },
};

export const landmarks = [
  {name: "Trachea", short: "Windpipe", x: 49.5, y: 20, info: [
    "One shared tube carries air toward the chest. C-shaped rings of cartilage help keep the passage open.",
    "Cartilage supports this conducting airway. The open side of each ring faces the esophagus. No alveoli line the trachea.",
    "The trachea is a conducting airway. A change in this shared passage can influence ventilation to both lungs.",
  ]},
  {name: "Main bronchi", short: "The first split", x: 56, y: 48, info: [
    "The windpipe splits in two. Each main bronchus leads into one lung. Together the two tubes are called bronchi.",
    "The carina is the ridge at the tracheal split. The right main bronchus is generally shorter, wider and more vertical than the left.",
    "The carina marks the bifurcation. A main bronchus supplies one lung, so obstruction here can affect a larger territory than obstruction of one segmental bronchus.",
  ]},
  {name: "Smaller bronchi", short: "Routes to each region", x: 28, y: 49, info: [
    "Each lung has sections called lobes. Three are on the right and two on the left. Branches carry air to each one.",
    "A lobar bronchus supplies a lobe. A segmental bronchus supplies a smaller bronchopulmonary segment within a lobe.",
    "Lobar and segmental bronchi distribute air to different territories. Narrowing in one branch can reduce distal ventilation while its blood supply continues.",
  ]},
  {name: "Bronchioles", short: "Narrow airways", x: 22.87, y: 51.05, info: [
    "The branches become tiny tubes called bronchioles. Muscle in their walls can tighten and make the opening smaller.",
    "Bronchioles lack cartilage. Terminal bronchioles end the conducting zone. Respiratory bronchioles have alveoli along their walls.",
    "Small airways depend partly on outward traction from surrounding lung tissue. Wall thickening, luminal mucus and loss of support can all limit expiratory flow.",
  ]},
  {name: "Alveoli", short: "Air sacs", x: 84.27, y: 26.66, info: [
    "Air reaches clusters of tiny air sacs called alveoli. Here, oxygen can cross into the blood.",
    "Alveolar ducts lead into clusters of alveoli. Their large combined surface and thin air–blood barrier favor diffusion.",
    "An intact alveolar surface and a perfused capillary network both matter. Destruction of alveolar walls can lower gas-transfer capacity as well as recoil.",
  ]},
];

export const references = {
  structure: ["NCBI Bookshelf", "Anatomy, Airway", "https://www.ncbi.nlm.nih.gov/books/NBK459258/"],
  carbon: ["NCBI Bookshelf", "Arterial Blood Gases", "https://www.ncbi.nlm.nih.gov/books/NBK371/"],
  activity: ["NHLBI", "How your body controls breathing", "https://www.nhlbi.nih.gov/health/lungs/body-controls-breathing"],
  route: ["NHLBI", "The respiratory system", "https://www.nhlbi.nih.gov/health/lungs/respiratory-system"],
  breath: ["NHLBI", "What breathing does for the body", "https://www.nhlbi.nih.gov/health/lungs/breathing-benefits"],
  pressure: ["NCBI Bookshelf", "Physiology, Boyle’s Law", "https://www.ncbi.nlm.nih.gov/books/NBK538183/"],
  dead: ["NCBI Bookshelf", "Physiology, Lung Dead Space", "https://www.ncbi.nlm.nih.gov/books/NBK482501/"],
  gas: ["NCBI Bookshelf", "Physiology, Pulmonary Ventilation and Perfusion", "https://www.ncbi.nlm.nih.gov/books/NBK539907/"],
  asthma: ["NHLBI", "Asthma", "https://www.nhlbi.nih.gov/health/asthma"],
  copd: ["NHLBI", "COPD", "https://www.nhlbi.nih.gov/health/copd"],
  tau: ["ATS Scholar", "How I Teach Auto-PEEP: Applying the Physiology of Expiration", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9886194/"],
  exertion: ["Primary Care Respiratory Journal", "No room to breathe: the importance of lung hyperinflation in COPD", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6442765/"],
};
export const readings = {
  school: [["route", "structure"], ["breath", "pressure"], ["breath", "gas"], ["breath", "activity"]],
  undergraduate: [["route", "structure", "gas"], ["pressure", "dead", "carbon"], ["breath", "gas"], ["dead", "copd", "carbon"]],
  graduate: [["route", "structure", "asthma"], ["pressure", "tau", "exertion"], ["gas", "copd"], ["exertion", "copd", "gas"]],
};
