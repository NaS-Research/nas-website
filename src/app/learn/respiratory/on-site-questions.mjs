// On-site respiratory questions use stable IDs so existing practice answers carry forward.
function question(id, origin, prompt, choices, answer, rationale, extra = {}) {
  return {id, origin, question: prompt, choices, answer, rationale, why: [], ...extra};
}

function recall(id, prompt, accepted, rationale) {
  return question(id, "Terminology", prompt, [accepted[0], "Other response"], 0, rationale,
    {kind: "recall", accepted});
}

function order(id, prompt, steps, correct, rationale) {
  return question(id, "Put in order", prompt, ["Correct order", "Other order"], 0, rationale,
    {kind: "order", steps, correct});
}

function trueFalse(id, prompt, isTrue, rationale) {
  return question(id, "True or false", prompt, ["True", "False"], isTrue ? 0 : 1, rationale);
}

export const onSiteQuestions = {
  airways: [
    question("identify-bronchiole", "Identify the structure", "What is the marker pointing to?",
      ["Blood vessel", "Respiratory bronchiole", "Alveolus"], 1,
      "This is the small airway leading toward the clusters of air sacs.",
      {marker: {x: 26, y: 20.5}, imageDescription: "The marker is on the larger open tube entering the cutaway from the upper left."}),
    question("identify-alveolus", "Identify the structure", "What is the marker pointing to?",
      ["Alveolus", "Trachea", "Main bronchus"], 0,
      "An alveolus is one tiny air sac. Collections of these sacs provide a large surface for gas exchange.",
      {marker: {x: 70, y: 74.2}, imageDescription: "The marker is inside one of the small cup-shaped spaces at the lower right of the cutaway."}),
    recall("term-trachea", "What is the anatomical name for the windpipe?", ["Trachea", "The trachea"],
      "The trachea carries air from the larynx to the two main bronchi."),
    trueFalse("main-bronchi", "The trachea splits into two main bronchi.", true,
      "One main bronchus carries air toward each lung."),
    order("upper-airway-route", "Starting at the nose or mouth, put these airway structures in order.",
      ["Trachea", "Larynx (voice box)", "Main bronchi", "Pharynx (throat)"],
      [3, 1, 0, 2], "Air crosses the pharynx, passes through the larynx and enters the trachea before reaching the main bronchi."),
    question("airway-cartilage", "Multiple choice", "What helps the windpipe stay open as air moves through it?",
      ["Thin alveolar walls", "Cartilage rings", "Nearby blood vessels"], 1,
      "The C-shaped cartilage rings support the trachea and help keep its passage open."),
    question("airway-narrowing", "Apply the concept", "What happens to the opening of a small bronchiole if muscle in its wall tightens?",
      ["It widens", "It stays the same size", "It narrows"], 2,
      "Tightening the muscle in the wall narrows the passage air flows through."),
    trueFalse("air-blood-paths", "Inhaled air normally travels through capillaries on its way to an air sac.", false,
      "Air reaches the sacs through airways. Capillaries carry blood next to the sacs."),
  ],
  ventilation: [
    order("inspiration-sequence", "Put the events at the start of a quiet breath in into order.",
      ["Air moves into the lungs", "The diaphragm contracts and moves down", "Lung pressure drops below outside pressure", "Chest space increases"],
      [1, 3, 2, 0], "The diaphragm contracts, chest space increases, pressure falls below atmospheric pressure, and air flows in."),
    trueFalse("quiet-expiration", "During a quiet breath out, the diaphragm contracts and moves downward.", false,
      "During quiet exhalation, the diaphragm relaxes and moves upward as the lungs recoil."),
    recall("term-diaphragm", "Name the dome-shaped muscle beneath the lungs that drives quiet inhalation.",
      ["Diaphragm", "The diaphragm", "Thoracic diaphragm"], "The diaphragm flattens as it contracts, increasing the space in the chest."),
    question("ventilation-pause", "Apply the concept", "Your airway is open, but air pauses briefly at the end of a breath in. What explains the pause?",
      ["Oxygen stops diffusing", "The lungs are empty", "Air pressure inside the lungs matches outside air pressure"], 2,
      "Bulk airflow pauses when the pressure difference falls to zero. Gas exchange across alveolar walls can continue."),
    question("expiration-pressure", "Apply the concept", "During a quiet breath out, how does air pressure inside the lungs compare with outside air pressure?",
      ["It is slightly higher", "It is slightly lower", "It stays equal throughout exhalation"], 0,
      "As the lungs recoil, pressure inside becomes briefly higher than outside pressure, so air flows out."),
    trueFalse("air-remains", "The lungs still contain air when a quiet breath out ends.", true,
      "The lungs retain air at the end of quiet exhalation, even when there is no net airflow."),
    order("expiration-sequence", "Put the events of a quiet breath out in order.",
      ["Air flows out", "Pressure inside the lungs rises above outside pressure", "The diaphragm relaxes and the lungs recoil"],
      [2, 1, 0], "As the diaphragm relaxes and the lungs recoil, pressure inside rises above outside pressure and drives air out."),
    question("inspiration-chest-space", "Multiple choice", "Which combination gives the lungs more room to expand during quiet inhalation?",
      ["The diaphragm rises and the ribs lift", "The diaphragm drops and the rib cage widens", "The diaphragm drops and the chest gets smaller"], 1,
      "The diaphragm moves down while the rib cage lifts and widens, increasing chest space."),
  ],
  exchange: [
    recall("term-diffusion", "What process moves oxygen from the alveoli into the blood down its pressure gradient?",
      ["Diffusion", "Passive diffusion", "Simple diffusion"], "Oxygen diffuses across the alveolar-capillary barrier toward its lower partial pressure in the incoming blood."),
    trueFalse("thin-wall", "A thinner barrier generally makes it easier for gases to diffuse between the alveoli and blood.", true,
      "A shorter diffusion distance helps gases move between air and blood."),
    question("exchange-pressure", "Read the values", "Oxygen partial pressure is 100 mmHg in an alveolus and 40 mmHg in the incoming blood. Which way will oxygen move?",
      ["From the blood into the alveolus", "From the alveolus into the blood", "There is no net movement"], 1,
      "The alveolar side is 60 mmHg higher, so oxygen moves from the alveolus into the blood."),
    question("hemoglobin-role", "Multiple choice", "What carries most of the oxygen in the blood?",
      ["Hemoglobin in red blood cells", "White blood cells", "Platelets"], 0,
      "Most oxygen in the blood binds to hemoglobin inside red blood cells."),
    recall("term-capillary", "What is the name of a tiny blood vessel that lies close to an alveolus?",
      ["Capillary", "A capillary", "Pulmonary capillary", "Blood capillary"], "Pulmonary capillaries bring blood close to the air in the alveoli."),
    trueFalse("gas-air-blood-separate", "For oxygen to enter the blood, air and blood have to mix inside the air sac.", false,
      "The air and blood stay separate. Gas molecules cross the thin wall between them."),
    question("exchange-without-airflow", "Apply the concept", "Air briefly stops flowing at the end of a breath in. What can still happen at an alveolus?",
      ["Oxygen can continue moving into the blood", "All movement of oxygen and carbon dioxide must stop", "Blood must enter the airway to pick up oxygen"], 0,
      "Airflow and gas exchange are different. Oxygen can keep crossing the wall if the oxygen pressure difference persists."),
    question("oxygen-after-crossing", "Multiple choice", "After oxygen crosses from an air sac into the blood, where does the oxygen-rich blood go next?",
      ["Back up the windpipe", "To the heart", "Into the next air sac"], 1,
      "Blood leaving the lungs returns to the heart, which pumps it to the rest of the body."),
  ],
  case: [
    order("case-oxygen-sequence", "Starting at an air sac, put oxygen’s route to a working leg muscle in order.",
      ["Oxygen enters the leg muscle tissue", "The heart pumps oxygen-rich blood toward the leg", "Oxygen crosses into a lung capillary"],
      [2, 1, 0], "Oxygen first crosses into lung capillaries. Blood returns to the heart, which pumps it to the leg, where oxygen enters the tissue."),
    question("case-pressure-change", "Apply the concept", "Maya breathes deeper on the stairs. Which step moves air into her lungs?",
      ["The lungs lower their pressure below outside pressure", "The heart pulls air down the windpipe", "Oxygen enters her leg muscles first"], 0,
      "As her chest expands, the pressure inside the lungs becomes lower than outside pressure and air moves in."),
    trueFalse("case-co2", "As working muscles produce more carbon dioxide, the blood carries it back to the lungs.", true,
      "The blood carries carbon dioxide from working tissues. It crosses into the alveoli and is exhaled."),
    question("case-recovery", "Apply the concept", "A minute after Maya sits down, why does her breathing start to settle?",
      ["Her leg muscles are doing less work", "Her leg muscles now use more oxygen than on the stairs", "Her blood no longer flows through the lungs"], 0,
      "As her leg muscles do less work, they use less oxygen and produce less carbon dioxide."),
    order("case-co2-sequence", "Put carbon dioxide’s route from Maya’s leg muscles to the outside air in order.",
      ["Exhaled air leaves the body", "Carbon dioxide enters the blood near the working muscle", "Carbon dioxide crosses into a lung air sac"],
      [1, 2, 0], "Carbon dioxide enters the blood near the muscle, crosses from blood into an air sac, then leaves in exhaled air."),
    question("case-working-muscles", "Multiple choice", "Compared with sitting at her desk, what are Maya’s leg muscles doing on the stairs?",
      ["Using less oxygen and making less carbon dioxide", "Using more oxygen and making more carbon dioxide", "Using more oxygen and making less carbon dioxide"], 1,
      "Working muscles use more oxygen and release more carbon dioxide as they meet the higher energy demand."),
    trueFalse("case-heart-pump", "Breathing deeper can bring more fresh air to Maya’s lungs. Her heart pumps the oxygen-rich blood to her legs.", true,
      "Breathing moves air to the alveoli. The heart moves blood carrying oxygen to the working muscles."),
  ],
};

export function recallMatches(response, accepted) {
  const normalize = text => text.trim().toLowerCase().replace(/[.!?]+$/, "").replace(/\s+/g, " ");
  return accepted.some(term => normalize(term) === normalize(response));
}
