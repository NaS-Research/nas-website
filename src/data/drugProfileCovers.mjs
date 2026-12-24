// Only exact, reviewed profile slugs get a cover. Combination drugs stay separate.
export const profileCovers = {
  albuterol: {
    category: "Respiratory", description: "A short-acting bronchodilator for bronchospasm.",
    src: "/learn/albuterol-drug-library-902689b418561e9e.webp",
    form: "Inhaler", strength: "90 mcg per actuation", alt: "Blue albuterol inhaler",
  },
  amlodipine: {
    category: "Cardiovascular", description: "A calcium channel blocker for high blood pressure and certain types of angina.",
    artworkNote: "Pictured: Norvasc 5 mg", src: "https://d2jscton1nmbq9.cloudfront.net/drug-library/cover-art/amlodipine/96bf08a9a9d85722dd3b9cb0bedc08c298e9d10368d3cf004d1de6457313717f/cover.png",
    form: "Norvasc tablet", strength: "5 mg",
    alt: "White tablets beside a 90-tablet bottle of Norvasc 5 mg. The front tablet is marked NORVASC and 5.",
  },
  atorvastatin: {
    category: "Cardiovascular", description: "A statin that lowers LDL cholesterol.", artworkNote: "Generic 10 mg shown",
    src: "/learn/atorvastatin-10mg-85337cd334e92b99.jpg",
    form: "Tablet", strength: "10 mg", alt: "Opposite faces of a tablet marked A 53 and 10",
  },
  "potassium-chloride": {
    category: "Electrolytes", description: "A potassium replacement for low blood potassium.",
    artworkNote: "Pictured: Klor-Con 10", src: "/learn/klor-con-10-cover-d1fcd59e74edc0992.webp",
    form: "Klor-Con 10 tablet", strength: "10 mEq (750 mg)",
    alt: "Two views of a round yellow tablet marked KC 10 beside a bottle of Klor-Con 10 extended-release potassium chloride.",
  },
  metformin: {
    category: "Diabetes", description: "An oral biguanide for type 2 diabetes.",
    src: "https://d2jscton1nmbq9.cloudfront.net/drug-library/cover-art/metformin/0f10be10058370d34a15ac1f44cbd8e7a378d357d38133003673b04b0ea5c970/cover.jpg",
    form: "Tablet", strength: "500 mg", alt: "Two views of a round white tablet",
  },
};
