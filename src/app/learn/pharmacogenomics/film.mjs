// Public English main verified signed out on launch day. Transcript from the v15 English captions.
// Never populate this from a URL parameter, private review file, or scheduled upload.
const approval = {
  "id": "dgwV6DQ9UWw",
  "channel": "UCayPiGDDH9euWzwkb9tA6ug",
  "language": "en",
  "title": "Who Can See Your DNA Test Results?",
  "kind": "final-main",
  "visibility": "public",
  "reviewed": true,
  "narrated": true,
  "signedOutPlayback": true,
  "embedAllowed": true,
  "watchUrl": "https://www.youtube.com/watch?v=dgwV6DQ9UWw",
  "checkedAt": "2026-12-25T20:46:29Z",
  "launchDay": "2026-12-25",
  "transcript": [
    "It says my DNA results are ready. Ready for who? Simone is imagining the moment after a cheek swab. She’d get a report that might help her care team choose a medicine. She also wants to know where that report would go. Start with what the test does.",
    "Then follow the result. At every stop, there’s a different question: Who holds it? Who can see it? And what are they allowed to do with it? You’re not getting a list of everything your DNA could tell us. This test looks for specific differences that can matter for some medicines.",
    "Take clopidogrel, a medicine used to help prevent blood clots. After you take it, your body has to turn some of it into an active form. Genetic differences can make that conversion less efficient for some people, so less active medicine is available.",
    "That’s one example of pharmacogenomics: using genetic information to help guide medication decisions. The result doesn’t make the decision by itself. Other medicines, health conditions and the reason for treatment matter too. So this gives you another piece of the puzzle.",
    "It doesn’t pick the medicine for me. If Simone agrees, the clinic sends her sample to the lab. It analyzes selected parts of her DNA and sends the care team a report. The team may store it in her medical record, where it could help with decisions later.",
    "The report and the swab are two different things. The lab could discard the sample while the report remains on file. Could I see the same report you see? You can ask for a copy. If it’s in a record covered by HIPAA, patients generally have the right to access it.",
    "We can also talk through what it means for you. That’s the first stop: the people and organizations involved in her care. Now look at who can use the information, and for what. In the United States, HIPAA protects identifiable genetic information held by covered healthcare organizations.",
    "It isn’t a rule that says a result can never leave the office. A covered provider may share information for treatment, for example, and certain disclosures for payment are allowed under the law. Is that the same rule that covers my employer? That’s where a different law comes in.",
    "GINA limits how most employers with at least fifteen employees can use genetic information. They generally can’t use it to decide whether to hire or fire someone. GINA also limits how covered health insurers use genetic information to determine eligibility or premiums.",
    "Its health insurance protections don’t extend to life, disability or long-term care insurance. Some states add protections. These are U.S. rules; other countries have their own. Simone also sees an ad for a test she could order at home. The swab may look familiar.",
    "What changes is who receives it and what rules apply. Many direct-to-consumer testing companies aren’t covered by HIPAA. Their policies may explain what they store, what they share and when they can destroy a sample or delete information. If I delete my account, is that the same as asking them to destroy my sample?",
    "Not necessarily. The account, the physical sample and copies of a report are separate. In a 2023 case, the Federal Trade Commission finalized an order settling allegations about a genetic testing company’s data security and promises about deleting DNA data.",
    "That case concerned one company; it doesn’t tell you what every company does. Simone can check the terms of the test she’s considering. Before I decide, what could this change about my treatment? Who gets the report? And what happens to the sample afterward?",
    "For this test, the lab would send the report to our team. Whether it changes anything depends on the medicine and the rest of your history. We can go over what the lab keeps and how long it keeps it before you decide. A report can sometimes say something about biological relatives, who share some of your DNA.",
    "How useful a result is also depends on what the test examines and the evidence for that medicine. Coverage can vary by insurance plan. And a consumer result on its own is not a reason to start, stop or change a medicine. The FDA says to discuss it with a healthcare provider first.",
    "A report can start a conversation. It can’t replace it. Who can see your DNA test results? Start with who holds them and how that organization can use them. A clinic, a testing company and a health insurer don’t all operate under the same rules. The answer starts with the route your result takes."
  ]
};
export function reviewedFilm(record) {
  if (!record || record.id !== "dgwV6DQ9UWw" || record.launchDay < "2026-12-25" ||
      record.channel !== "UCayPiGDDH9euWzwkb9tA6ug" || record.language !== "en" ||
      record.title !== "Who Can See Your DNA Test Results?" ||
      record.kind !== "final-main" || record.visibility !== "public" ||
      record.reviewed !== true || record.narrated !== true ||
      record.signedOutPlayback !== true || record.embedAllowed !== true ||
      record.watchUrl !== "https://www.youtube.com/watch?v=" + record.id ||
      !Array.isArray(record.transcript) || !record.transcript.length ||
      !record.transcript.every(s => typeof s === "string" && s.trim())) return null;
  const when = Date.parse(record.checkedAt);
  if (!Number.isFinite(when) || !record.checkedAt?.endsWith?.("Z") || !/^\d{4}-\d\d-\d\d$/.test(record.launchDay ?? "")) return null;
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone:"America/Chicago",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",hourCycle:"h23"
  }).formatToParts(when).map(p => [p.type,p.value]));
  if ([parts.year,parts.month,parts.day].join("-") !== record.launchDay || Number(parts.hour)<12) return null;
  return {id:record.id, title:record.title, transcript:record.transcript,
    prompt:"Follow Simone’s sample and her report. Who holds each one, and what can they do with it?"};
}
export const film = reviewedFilm(approval);
