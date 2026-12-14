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
  ],
};

export function recallMatches(response, accepted) {
  const normalize = text => text.trim().toLowerCase().replace(/[.!?]+$/, "").replace(/\s+/g, " ");
  return accepted.some(term => normalize(term) === normalize(response));
}
