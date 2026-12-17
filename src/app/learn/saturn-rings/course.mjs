export const lessons = [{
  tab: "Inside the rings",
  title: "Ring composition and orbital motion",
  objective: "Explain why billions of separate pieces can look like a smooth band that almost disappears from the side.",
  intro: "Imagine riding a spacecraft toward Saturn. Through the window you see a bright stripe. As you approach, gaps appear in the stripe. The closer you get, the more the view resembles a swarm of tiny moons.",
  prompt: "Try changing the distance first. Then change only your viewing angle.",
  caseStudy: false,
}];

export const teaching = {
  rings: {
    before: [],
    after: [["Ring-plane crossings", [
      "As Saturn travels around the Sun, Earth sometimes passes through the plane of its rings. A telescope can show what looks like a planet without rings. The ice is still in orbit. Explain why the rings seem to vanish and then return."
    ], "Getting closer reveals the separate pieces. Moving to the side reveals how thin their shared layer is. Each change in viewpoint tells you something different."]],
  },
};
export const course = {
  objectives: lessons.map(lesson => lesson.objective),
  takeaway: "Billions of orbiting pieces, mostly water ice, blend into bands from far away. Seen edge-on, the rings present a very thin strip.",
};
export const sources = [
  ["NASA · Saturn facts", "https://science.nasa.gov/saturn/facts/"],
  ["NASA · Cassini ring science", "https://science.nasa.gov/mission/cassini/science/rings/"],
  ["Reference photograph · Cassini, NASA/JPL-Caltech/Space Science Institute", "https://science.nasa.gov/wp-content/uploads/2024/03/saturn-farewell-pia21345.jpg"],
];

const items = [
  ["What makes up most of Saturn’s ring material?", "Water ice", "Rock", "Metallic dust", "Water ice dominates. Dust and rock make up a smaller share."],
  ["A probe passes through a small patch of a bright ring. What would a close camera resolve?", "Separate pieces with gaps", "A continuous ice crust", "A layer of liquid water", "Individual particles blend together in a distant view."],
  ["Which description captures the size range?", "Finer than sand to as large as a house", "Every piece is about the size of a pebble", "Every piece is larger than a house", "The smallest grains and the largest chunks differ enormously in size."],
  ["What keeps a chunk of ice moving around Saturn?", "Saturn’s gravity bending its path", "A rigid connection to the next chunk", "A solid track beneath the ice", "The moving ice follows an orbit under Saturn’s gravity."],
  ["Two pieces begin side by side at different distances from Saturn. Which completes a circular orbit first?", "The inner piece", "The outer piece", "Both finish together", "An inner particle travels faster along a shorter path."],
  ["How is a ring different from a spinning bicycle wheel?", "Pieces can orbit at different rates", "All parts stay locked together", "Only its outside edge moves", "Each particle has its own orbit. A rigid wheel turns as one."],
  ["A telescope shows a smooth stripe. Why might it miss the gaps?", "The gaps are too small to distinguish at that distance", "Gravity seals the gaps when viewed from Earth", "All the ice melts on the sunlit side", "Very small details blend together at a distance."],
  ["What else can be found among the ice?", "Dust and rock", "Only liquid droplets", "Only solid gold", "The rings contain smaller amounts of rocky and dusty material."],
  ["Which observation best supports the idea of separate orbits?", "An inner marker pulls ahead of an outer one", "A distant image looks smooth", "The planet casts a shadow", "Different orbital periods let markers drift out of alignment."],
  ["Which view shows the least ring area?", "Looking along the ring plane", "Looking straight down on the rings", "Looking from well above the plane", "Edge-on, the broad surface is almost hidden."],
  ["How thick are the main rings in many places?", "About the height of a three-story building", "About the diameter of Saturn", "About the distance from Earth to the Moon", "A typical thickness is around ten meters, though it varies."],
  ["Your spacecraft crosses the ring plane. How does the view change?", "The rings narrow and then open up again", "They grow wider and stay wide", "They vanish permanently", "Crossing the plane brings the opposite face into view."],
  ["The rings seem to vanish. What is happening to the ice?", "It continues orbiting Saturn", "It falls into the atmosphere all at once", "It changes into gas all at once", "Viewing geometry can hide the rings while the ice remains in orbit."],
  ["Which household object best models the rings’ proportions?", "A broad sheet of paper", "A tennis ball", "A solid cube", "Paper has a wide face and a thin edge. Its solid structure is where the analogy breaks down."],
  ["How could you test the effect of viewing angle alone?", "Stay at the same distance and move above the plane", "Zoom closer without changing angle", "Replace the ice with rock", "Holding distance and material fixed isolates the effect of angle."],
  ["A dark band appears between bright bands. What can you conclude from brightness alone?", "Less light reaches you from that band", "The band is completely empty", "The band must be solid rock", "Particles can be more sparsely spaced in darker regions. Darkness alone cannot establish that a gap is empty."],
  ["Why can the rings be wide but hard to see from the side?", "Width across the plane is much greater than thickness", "Their thickness exceeds their width", "Width and thickness are identical", "Looking across a thin layer leaves very little projected area."],
  ["Which maneuver best reveals individual grains?", "Approach a patch with the same camera", "Back away from the planet", "Turn the entire ring system edge-on from far away", "Approaching makes each particle occupy more of the view."],
  ["The view changes from thirty degrees above to thirty degrees below the plane. How wide does the band appear at those two positions in the model?", "Equally open", "Wider from above", "Invisible from below", "Equal angles on opposite sides give the same projected opening."],
  ["What does the paper analogy leave out?", "The independent motion of the particles", "The contrast between width and thickness", "The narrow edge visible from the side", "Paper is continuous. A ring consists of many separate orbiting particles."],
  ["Which observation from Earth would suggest a ring-plane crossing?", "The bands narrow to a fine line and later widen", "The rings turn into a bright sphere", "Saturn itself disappears along with the rings", "The rings present their thin edge while the planet remains visible."],
];
export const questions = {rings: items.map(([question, correct, a, b, rationale], i) => {
  const choices = [a, b];
  const answer = (i * 2 + 1) % 3;
  choices.splice(answer, 0, correct);
  return {id: "saturn-ring-" + (i + 1), question, choices, answer, rationale, why: []};
})};
