export const lessons = [
  {tab:"Four chambers",title:"The beat at your wrist",
    objective:"Find the two rooms that receive blood and the two that pump it out.",
    intro:"Rest two fingertips on the thumb side of your other wrist. That little tap is a pulse. Each time the left side of your heart pushes blood out, a wave of pressure travels along your arteries. At your wrist, an artery close to the skin stretches a little.",
    prompt:"Picture the ripple from a pebble. The wave can reach you well before a drop of water does."},
  {tab:"To the lungs",title:"The right side of the heart",
    objective:"Guide one drop from the body to the lungs through two valves.",
    intro:"Imagine a drop leaving your hand after it has given some oxygen to the tissues. It travels back toward your chest. Two large veins bring blood from the upper and lower body to the heart. Each is called a vena cava.",
    prompt:"Start in the upper vein. Which room receives the blood from your hand?"},
  {tab:"To the body",title:"The left side of the heart",
    objective:"Follow the drop back to your hand and explain the thicker wall.",
    intro:"Our drop has picked up oxygen in the lungs. Pulmonary veins bring it to the left atrium. It still needs a push to reach your hand.",
    prompt:"Look at the muscle on the outside of each lower room. Where do you see a thicker wall?"},
  {tab:"One loop",title:"One continuous trip",
    objective:"Put both routes together and name a vessel by its direction.",
    intro:"Our drop has reached your hand again. It can make another trip. This time, imagine the labels and colors have faded. You still know which way the blood is moving.",
    prompt:"An artery carries blood away from the heart. A vein brings blood back. Try that rule on the vessels next to the lungs.",caseStudy:false}
];
export const teaching = {
  chambers:{before:[],after:[["Two pumps, side by side",[
    "A wall called the septum keeps the right and left sides apart. Each side has an upper room, or atrium, and a lower room, or ventricle. The upper rooms are called the atria.",
    "Blood flows from each atrium into the ventricle below it. The atria give a little extra push. Then both ventricles squeeze together. One sends blood to the lungs while the other sends it to the body."
  ]]]},
  lungs:{before:[],after:[["Where the drop picks up oxygen",[
    "The pulmonary arteries branch into tiny vessels called capillaries. They wrap around the air sacs in your lungs. Oxygen moves from the air sacs into the blood. Carbon dioxide moves the other way so you can breathe it out.",
    "Adding oxygen to blood is called oxygenation. The trip from the right ventricle through the lungs and back to the left atrium is the pulmonary circulation."
  ]]]},
  body:{before:[],after:[["Back at your wrist",[
    "The aorta branches into smaller arteries. One route leads to your wrist and hand. In tiny capillaries, oxygen leaves the blood and enters nearby tissues. Veins bring the blood back.",
    "The right and left pumps move about the same amount of blood over time. The thicker left wall lets the heart push harder against the greater resistance of the body’s vessels."
  ]]]},
  loop:{before:[],after:[["One drop, many beats",[
    "Our drop visits the lungs and then the body. It takes many beats to make the trip. With every beat the two pumps move different drops at the same time.",
    "Feel that tap at your wrist again. While the left ventricle sends a wave your way, what is the right ventricle doing?"
  ],"It is pushing blood toward the lungs. Both sides work together, even though our drop visits them one at a time."]]}
};
export const glossary={
  chambers:[
    ["Pulse","The tap you can feel as a pressure wave travels along an artery."],
    ["Atrium","An upper heart chamber that receives blood from veins."],
    ["Ventricle","A lower chamber that pumps blood out into an artery."],
    ["Septum","The wall between the right and left sides of the heart."]],
  lungs:[
    ["Vena cava","One of the two large veins that return blood from the body to the right atrium."],
    ["Valve","A flap or set of flaps that opens for forward flow and closes to limit backward flow."],
    ["Pulmonary circulation","The route from the right ventricle through the lungs to the left atrium."],
    ["Oxygenation","The process of adding oxygen to the blood."]],
  body:[
    ["Mitral valve","The valve between the left atrium and left ventricle."],
    ["Aortic valve","The valve at the exit from the left ventricle into the aorta."],
    ["Aorta","The largest artery in the body. It carries blood away from the left ventricle."]],
  loop:[
    ["Artery","A vessel carrying blood away from the heart."],
    ["Vein","A vessel carrying blood toward the heart."],
    ["Capillary","A tiny blood vessel where oxygen and other substances can move between blood and nearby tissues."]]
};
export const course={
  objectives:lessons.map(lesson=>lesson.objective),
  takeaway:"The right ventricle pumps to the lungs. The left ventricle pumps to the body. Arteries carry blood away from the heart and veins bring it back.",
  debrief:["The tap at your wrist","Each beat sends blood along both routes at once."]
};
export const resources=[
  ["NaS 3D Studio · Heart cutaway","https://nasresearch.bio/institute/3d-studio?model=internal-heart-cutaway"],
  ["Where Your Next Breath Goes · Gas exchange","/institute/respiratory#exchange"]];
export const sources=[
  ["NHLBI · How blood flows through the heart","https://www.nhlbi.nih.gov/health/heart/blood-flow"],
  ["NHLBI · Anatomy of the heart","https://www.nhlbi.nih.gov/health/heart/anatomy"],
  ["MedlinePlus · Pulse","https://medlineplus.gov/ency/article/003399.htm"],
  ["OpenStax · Blood flow and pulse","https://openstax.org/books/anatomy-and-physiology-2e/pages/20-2-blood-flow-blood-pressure-and-resistance"],
  ["OpenStax · Heart anatomy and ventricular walls","https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy"]
];
