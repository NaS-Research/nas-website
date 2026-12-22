// Imported on the server. A deliberate short practice set, independent of official assessments.
import {onSiteQuestions} from "./on-site-questions.mjs";
import { asthmaModule } from "../../../data/modules/asthma.js";
import { chronicObstructivePulmonaryDiseaseModule as copdModule } from "../../../data/modules/chronicObstructivePulmonaryDisease.js";

function gap(id, question, answer, choices, rationale, why, context = "") {
  return { id, question, answer, choices, rationale, why, context, origin: "Respiratory practice" };
}

// Preserve the original source anchor because it is part of the saved practice version.
// Choice order changes here so the first answer isn't consistently the right one.
function fromBank(source, id, order, why, context = "") {
  const q = source.questionBank.find(row => row.id === id);
  if (!q || order.length !== q.choices.length || why.length !== q.choices.length || new Set(order).size !== q.choices.length || !order.every(i => q.choices[i]) ||
    !source.submodules.some(s => "#" + s.slug === q.reviewHref)) throw Error("Check the linked NaS question " + id);
  const origin = source === asthmaModule ? "Asthma" : "COPD";
  return {
    id, question: q.question, choices: order.map(i => q.choices[i]), answer: order.indexOf(q.answer),
    rationale: q.rationale, why: order.map(i => why[i]), context, origin: origin + " practice",
    reviewHref: "/institute/pharmacy/modules/" + source.slug + q.reviewHref,
  };
}

export function buildPractice() {
  return {
    school: {
      airways: [
        gap("route", "After air enters the windpipe, which route takes it to an air sac?", 1,
          ["Bronchioles → bronchi → alveoli", "Bronchi → bronchioles → alveoli", "Bronchi → capillaries → alveoli"],
          "Air travels through the two main bronchi, branches into smaller tubes and reaches the alveoli.",
          ["The main bronchi come before their smaller branches.", "", "Capillaries carry blood. Inhaled air stays on the air side of the thin wall."]),
      ],
      ventilation: [
        gap("dome", "The diaphragm tightens and moves down. What happens as you start to breathe in?", 2,
          ["Chest space shrinks and air leaves.", "Chest space grows and air stops moving.", "Chest space grows and air flows in."],
          "As the lungs expand, pressure inside briefly falls below outside pressure. Air flows toward that lower pressure.",
          ["This describes the direction of change during a quiet breath out.", "Flow stops after the pressures have balanced, at the end of the breath in.", ""]),
      ],
      exchange: [
        gap("crossing", "In a healthy lung, which way do the gases move across the thin wall?", 0,
          ["Oxygen into blood, carbon dioxide into the air sac", "Both gases into the blood", "Oxygen into the air sac, carbon dioxide into blood"],
          "Blood returning from working muscles picks up oxygen at the air sac and leaves carbon dioxide there to be breathed out.",
          ["", "The returning blood has carbon dioxide to release into the air sac.", "Those directions fit oxygen delivery and carbon dioxide pickup at a muscle. The lung reverses the trip."]),
      ],
      case: [
        gap("stairs", "Which change helps Maya supply more oxygen to her leg muscles?", 1,
          ["Air goes straight from her windpipe to her legs.", "More fresh air reaches the air sacs, and blood carries oxygen onward.", "Her diaphragm pumps oxygen through her blood vessels."],
          "Deeper breaths deliver more fresh air to the alveoli. Oxygen crosses into blood, and the heart pumps that blood to working muscles.",
          ["The airway ends in the lungs. Blood carries oxygen the rest of the way.", "", "The diaphragm moves air. The heart pumps blood."]),
        gap("home", "Where does the extra carbon dioxide from her leg muscles go next?", 2,
          ["It is turned into oxygen inside her lungs.", "It travels up the windpipe directly from her muscles.", "Blood brings it to the lungs, then she exhales it."],
          "Carbon dioxide moves from muscle to blood and then into the air sacs. It returns through the branching tubes and leaves through her mouth or nose.",
          ["The lungs exchange the gases. They do not change one gas into the other.", "Blood vessels carry carbon dioxide away from muscles and deliver it to the lungs.", ""],
          "Maya’s muscles also produce more carbon dioxide as she climbs."),
      ],
    },
    undergraduate: {
      airways: [
        gap("boundary", "Which structure first has alveoli opening along its wall?", 2,
          ["Segmental bronchus", "Terminal bronchiole", "Respiratory bronchiole", "Alveolar duct"],
          "Respiratory bronchioles begin the respiratory zone. Alveoli interrupt their walls before the airway continues into alveolar ducts.",
          ["The segmental bronchus conducts air to a region of a lobe.", "The terminal bronchiole is the last purely conducting airway.", "", "Alveolar ducts are farther along the route."]),
      ],
      ventilation: [
        gap("balance", "At the end of quiet inspiration, the airway is open and flow has stopped. What explains this?", 0,
          ["Alveolar pressure equals atmospheric pressure.", "Pleural pressure equals atmospheric pressure.", "Alveolar pressure is at its lowest point."],
          "With an open airway, flow ceases as the alveolar-to-atmospheric pressure difference reaches zero, even though lung volume is near its tidal maximum.",
          ["", "Pleural pressure can remain below atmospheric pressure while alveolar pressure equals it.", "Subatmospheric alveolar pressure drives air inward during inspiration."]),
      ],
      exchange: [
        gap("gradient", "Alveolar oxygen pressure is 100 mmHg and incoming blood oxygen pressure is 40 mmHg. Which prediction follows?", 1,
          ["Oxygen leaves the blood down a 60 mmHg gradient.", "Oxygen enters the blood down a 60 mmHg gradient.", "Oxygen cannot move unless total airway pressure is positive."],
          "The oxygen partial pressure difference is 100 − 40 = 60 mmHg into the blood. Diffusion can continue during a pause in bulk airflow.",
          ["Check which side has the higher oxygen partial pressure.", "", "The gradient for one gas can persist even when total alveolar pressure equals ambient."]),
      ],
      case: [
        gap("dead-space", "What are the alveolar ventilation rates for A and B, respectively?", 2,
          ["6.0 and 6.0 L/min", "4.2 and 4.2 L/min", "4.2 and 2.4 L/min", "2.4 and 4.2 L/min"],
          "A delivers (500 − 150) × 12 = 4,200 mL/min. B delivers (250 − 150) × 24 = 2,400 mL/min. The faster rhythm ventilates the same dead space twice as often.",
          ["These are minute ventilation values before subtracting dead space.", "B spends a greater fraction of each breath in dead space.", "", "The smaller breaths in B leave only 100 mL per breath for exchange."]),
        gap("co2", "If the switch from A to B continues, what happens to alveolar carbon dioxide at the new steady state?", 0,
          ["It rises.", "It stays the same.", "It falls."],
          "At fixed carbon dioxide production, lower alveolar ventilation clears less carbon dioxide initially. Its partial pressure rises until elimination again matches production.",
          ["", "Total ventilation is unchanged, but alveolar ventilation falls.", "A rise in alveolar ventilation would tend to lower carbon dioxide. Here it falls."]),
        fromBank(copdModule, "copd-001", [3, 2, 0, 1],
          ["", "Uniform widening would lower resistance in those airways.", "Blood cells carry oxygen. They do not form the airway wall or its lumen.", "Emphysema can reduce recoil and support for small airways."],
          "Now consider a different way to limit fresh gas delivery. In chronic obstructive pulmonary disease (COPD), some conducting airways are narrowed."),
      ],
    },
    graduate: {
      airways: [
        fromBank(asthmaModule, "asthma-004", [2, 0, 3, 1],
          ["", "Symptoms can improve while inflammation persists.", "Muscle relaxation does not remove mucus-producing glands.", "Intervals of normal breathing can occur in variable airway disease."]),
      ],
      ventilation: [
        fromBank(copdModule, "copd-005", [3, 1, 2, 0],
          ["", "Septa and their attachments are lost in emphysema.", "Destruction of alveolar walls reduces exchange surface.", "Emphysema is a structural change in the gas-exchanging region."]),
        gap("time-constant", "In the passive model, expiration lasts 1 s and the time constant is 2 s. About how much of the initial volume above equilibrium remains?", 1,
          ["14%", "61%", "37%", "0%"],
          "The remaining fraction is exp(−1/2) ≈ 0.61. Expiration has lasted only half of a time constant.",
          ["About 14% remains after two full time constants.", "", "About 37% remains after one time constant, which here would take 2 s.", "The simplified decay approaches zero gradually. Some of the original excess volume remains after one second."]),
      ],
      exchange: [
        fromBank(copdModule, "copd-010", [0, 3, 1, 2],
          ["Uniform matching would reduce regional inefficiency.", "", "Pulmonary vascular changes also redistribute perfusion.", "Loss of alveolar surface can decrease diffusion capacity."]),
      ],
      case: [
        fromBank(copdModule, "copd-006", [3, 0, 2, 1],
          ["Oximetry at rest does not capture the volume available for the next inspiration during exercise.", "", "Exercise increases demand. Normalization of expiratory flow does not follow.", "A resting saturation cannot establish or exclude airflow obstruction."]),
        fromBank(copdModule, "copd-007", [0, 2, 3, 1],
          ["An eosinophil count does not quantify operating lung volumes.", "Heart rate does not measure the volume at the end of expiration.", "", "Medication count is not a lung-volume measurement."],
          "FEV₁ is the volume exhaled in the first second of a forced breath out. The team wants to test the proposed mechanical bottleneck."),
        fromBank(copdModule, "copd-030", [1, 3, 0, 2],
          ["Forced expiratory volume describes how much air leaves the lungs in a given time. Gas transfer depends on the exchange surface and the blood reaching it.", "", "A spirometric ratio and gas-transfer capacity measure different functions.", "Reduced transfer can occur for more than one reason and cannot by itself establish COPD."],
          "The same patient may also have less functioning alveolar surface. The team asks a separate question about gas transfer."),
      ],
    },
  };
}

export function buildModulePractice() {
  const practice = buildPractice();
  for (const [section, questions] of Object.entries(onSiteQuestions)) {
    practice.school[section] = [...practice.school[section], ...questions];
  }
  return practice;
}
