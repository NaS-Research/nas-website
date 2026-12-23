export const PATH = "/institute/heart";
export const sections = ["chambers","lungs","body","loop"];
export function plate(phase="filling"){
  const path = "/learn/heart/art/"+phase;
  return {src:path+"640.webp",srcSet:path+"640.webp 640w, "+path+"1344.webp 1344w",width:1344,height:1680};
}
export const entry = {
  title:"The Heart: Two Pumps, One Loop", href:PATH, subject:"Cardiovascular Physiology",
  type:"Module", detail:"4 lessons", updatedAt:"2026-12-23",
  description:"Trace one drop of blood from your wrist through all four heart chambers and back to your hand.",
  cover:{...plate(),guestSrc:"/favicon.svg"},
  topics:["Heart","Pulse","Circulation","Cardiac anatomy","Artery","Vein","Oxygenation","Atrium","Ventricle","Septum","Heart valves","Aorta","Vena cava","Pulmonary circulation"],
  recommendationTags:["cardiovascular-system","heart-anatomy","pulmonary-circulation","gas-exchange","oxygen-transport","blood-flow","physiology"]
};
