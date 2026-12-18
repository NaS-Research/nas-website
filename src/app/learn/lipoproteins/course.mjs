import {sections} from "./catalog.mjs";

const notes=[
  [
    "Particle structure",
    "The lipoprotein surface and core",
    "Place each lipid where its chemistry allows it to travel in plasma.",
    "Mara shakes oil and water in a jar. The oil breaks into droplets, then gathers again. Blood plasma is mostly water. To carry a large load of oily molecules, the body packages them inside particles called lipoproteins.",
    "Choose a component to locate it in the particle.",
    "Why one layer works",
    "Think of a life jacket with an outside that meets water and an inside that wraps around cargo. A phospholipid has a water-friendly head and two water-avoiding tails. The heads face plasma. The tails point into the oily core. One layer is enough because only the outside meets water.",
    "A cell membrane separates two watery compartments, so it uses a bilayer. Both faces have heads in contact with water. In a lipoprotein, the center is filled with triglycerides and cholesteryl esters.",
    "A change in address",
    "Free cholesterol has a small polar group that can sit near the surface. Joining a fatty acid to that group makes a cholesteryl ester, which fits in the hydrophobic core. Surface proteins can stabilize the particle, assist enzymes or act as recognition signals.",
    "A triglyceride is energy cargo. A cholesteryl ester is a packaged form of cholesterol. Both belong in the core."
  ],
  [
    "Dietary route",
    "Chylomicrons and their remnants",
    "Trace dietary fat from the small intestine through lymph and blood to the liver.",
    "Mara drizzles olive oil on bread. Follow a fatty acid from that oil. Digestion frees it from a triglyceride. An intestinal lining cell takes it up and joins it to other pieces to rebuild a triglyceride.",
    "Follow the package. Notice what leaves it and which protein stays.",
    "A detour through lymph",
    "The cell packs many triglycerides into a large chylomicron supported by ApoB-48. Picture a delivery truck leaving a warehouse by a side road. Its first stop is a lacteal, a tiny lymph vessel in an intestinal villus.",
    "Larger lymph vessels lead to the thoracic duct, which drains into venous blood. This is the usual route for fat carried in chylomicrons. Some shorter fatty acids take a more direct path to portal blood.",
    "Cargo and carrier take different paths",
    "At capillaries, lipoprotein lipase (LPL) breaks down triglycerides. Muscle can use the released fatty acids for energy. Adipose tissue can store them after rebuilding triglycerides. ApoC-II on the particle helps activate LPL.",
    "The remaining particle shrinks. It still carries ApoB-48. ApoE helps the liver recognize and take up this chylomicron remnant. The scaffold and the recognition signal have different jobs."
  ],
  [
    "Liver route",
    "VLDL, IDL and LDL",
    "Predict two possible fates of a liver-derived remnant and identify its persistent scaffold.",
    "Now start a second delivery at Mara’s liver. It can package triglycerides into very low-density lipoprotein, or VLDL. This particle enters blood directly and carries ApoB-100.",
    "At IDL, try both branches. Check which protein survives every step.",
    "One gene, two protein lengths",
    "The same APOB gene supplies both sets of instructions. In human intestinal cells, editing one letter in the RNA creates an early stop. Translation ends after roughly 48% of the full sequence, producing ApoB-48.",
    "Liver cells use the full-length message to make ApoB-100. Imagine printing the same document with an earlier end marker in one copy. The DNA in the two tissues can be the same.",
    "Why LDL has a greater cholesterol share",
    "GPIHBP1 transports LPL to the blood-facing surface of capillary cells and anchors it there. LPL releases fatty acids from VLDL triglycerides. The shrinking remnant is intermediate-density lipoprotein, or IDL.",
    "Some IDL returns to the liver through ApoE-mediated uptake. Further triglyceride loss, aided by hepatic lipase, can turn other IDL into smaller, denser LDL. Removing triglycerides increases cholesterol’s share of the cargo even without adding cholesterol. ApoB-100 stays on board."
  ],
  [
    "LDL uptake",
    "LDL receptor–mediated endocytosis",
    "Follow LDL and its receptor to their different destinations inside a liver cell.",
    "An LDL particle in Mara’s blood meets a liver cell. Its ApoB-100 has a region that fits the LDL receptor. Binding is only the first step. The cell has to bring a whole particle through its boundary.",
    "Step through uptake. Follow the blue receptor separately from the gold cargo.",
    "The receiving dock",
    "A receptor binds the particle at the cell surface. A patch of membrane bends inward around the pair. The pocket pinches off as a vesicle, bringing the particle inside. This selective process is receptor-mediated endocytosis.",
    "Think of a reusable clamp on a loading dock. The clamp holds the delivery while it enters, then releases it at an unloading station called an endosome.",
    "Two destinations",
    "As the endosome becomes more acidic, LDL separates from its receptor. The receptor can recycle back to the cell surface to capture another LDL particle.",
    "LDL proceeds toward a lysosome. Enzymes break down the particle and hydrolyze cholesteryl esters to release free cholesterol. The liver cell can use it to build membranes. A receptor can make many trips while a particular LDL particle is dismantled."
  ],
  [
    "HDL and Lp(a)",
    "HDL, LDL and lipoprotein(a)",
    "Distinguish ApoA-I from apo(a) and connect each to its particle.",
    "Three samples arrive in the lab. Two labels sound almost identical when read aloud. A missing Roman numeral changes the entire identification.",
    "Switch particles and inspect their protein signatures.",
    "A family of carriers",
    "High-density lipoprotein, or HDL, is a family of particles of different sizes and compositions. Its principal protein is ApoA-I, pronounced A one. Relative to triglyceride-rich particles, HDL has a high proportion of protein.",
    "In one route, HDL accepts cholesterol from cells and helps move it toward the liver. This is part of reverse cholesterol transport. The liver can receive cholesterol directly from HDL or indirectly through other particles.",
    "The extra strand",
    "An ordinary LDL particle carries ApoB-100. Lipoprotein(a), spoken as lipoprotein little a, has an LDL-like particle with an additional protein called apo(a) linked to ApoB-100 by a disulfide bond.",
    "The parentheses in apo(a) are a useful clue. ApoA-I belongs to HDL. Apo(a) distinguishes Lp(a). These names describe different proteins with different structures."
  ],
  [
    "Lab interpretation",
    "LDL cholesterol and particle number",
    "Explain how equal LDL-C concentrations can occur with different particle counts.",
    "Two equal volumes of plasma arrive at Mara’s lab. Each contains the same total amount of LDL cholesterol. One sample has more LDL particles. The measurements can both be correct.",
    "Divide the same cholesterol load among more particles. Keep the sample volume fixed.",
    "What the C measures",
    "LDL-C is the concentration of cholesterol assigned to LDL, often reported in milligrams per deciliter. Imagine dividing twelve coins among several envelopes. Counting the coins will never tell you how many envelopes you used.",
    "The average cholesterol cargo per particle can vary. More particles with smaller loads can carry the same total cholesterol as fewer particles with larger loads.",
    "Reading the result carefully",
    "Depending on the method, cholesterol in IDL and Lp(a) can contribute to reported LDL-C. ApoB concentration provides a different clue because each ApoB-containing particle carries one ApoB molecule. Several particle families contribute to that measurement.",
    "To identify a particle, trace its origin, its cargo and its next recognition step. A chylomicron remnant can return to the liver through ApoE. LDL can bind the LDL receptor through ApoB-100. The lab value alone cannot reconstruct either route."
  ]
];
export const lessons=notes.map(([tab,title,objective,intro,prompt])=>({tab,title,objective,intro,prompt,caseStudy:false}));
export const teaching=Object.fromEntries(notes.map(([, , , , ,heading,a,b,second,c,d],i)=>[sections[i],{before:[[heading,[a,b]]],after:[[second,[c,d]]]}]));
export const course={
  objectives:lessons.map(l=>l.objective),
  takeaway:"Chylomicrons carry dietary lipid through lymph to blood. VLDL leaves the liver and can become IDL and LDL. Follow the scaffold, the changing cargo and the destination separately."
};
export const sources=[
 ["Endotext · Introduction to Lipids and Lipoproteins","https://www.ncbi.nlm.nih.gov/books/NBK305896/"],
 ["MedlinePlus · Cholesterol levels","https://medlineplus.gov/lab-tests/cholesterol-levels/"],
 ["MedlinePlus · Lipoprotein (a) blood test","https://medlineplus.gov/lab-tests/lipoprotein-a-blood-test/"]
];
const banks=[
  [
    [
      [
        "Hydrophobic core",
        "Water-facing surface",
        "Surrounding plasma"
      ],
      [
        "Where do triglycerides concentrate?",
        "Which region holds most cholesteryl esters?",
        "Where would you place lipids that avoid water?",
        "The oily core shields triglycerides and cholesteryl esters from plasma."
      ]
    ],
    [
      [
        "Phospholipid heads",
        "Phospholipid tails",
        "Cholesteryl esters"
      ],
      [
        "What faces plasma in the outer layer?",
        "Which part of a phospholipid interacts with water?",
        "What would a water molecule encounter first on the phospholipid coat?",
        "Polar heads face water while the tails point inward."
      ]
    ],
    [
      [
        "Free cholesterol",
        "Cholesteryl ester",
        "Triglyceride"
      ],
      [
        "Which surface lipid has an unesterified hydroxyl group?",
        "Which form of cholesterol sits among the phospholipids?",
        "What remains after a fatty acid is removed from a cholesteryl ester, besides the fatty acid?",
        "Free cholesterol has an exposed polar group that helps it sit at the surface."
      ]
    ],
    [
      [
        "Cholesteryl ester",
        "Free cholesterol",
        "Apolipoprotein"
      ],
      [
        "Which lipid forms when cholesterol joins a fatty acid?",
        "What does a gold diamond represent in the core?",
        "Which form of cholesterol is better suited to oily cargo?",
        "Esterification makes cholesterol more hydrophobic."
      ]
    ],
    [
      [
        "One phospholipid layer",
        "Two phospholipid layers",
        "A coat made solely of protein"
      ],
      [
        "What surrounds the oily center of a typical spherical lipoprotein?",
        "Which arrangement puts heads outside and tails toward one oily compartment?",
        "How does a lipoprotein coat differ from a cell membrane’s bilayer?",
        "A monolayer separates a watery exterior from an oily interior."
      ]
    ],
    [
      [
        "Apolipoprotein",
        "Triglyceride",
        "Cholesteryl ester"
      ],
      [
        "Which component can act as a recognition signal?",
        "Which surface component can help an enzyme work?",
        "Which component can serve as a structural scaffold?",
        "Apolipoproteins can have structural, regulatory or recognition roles."
      ]
    ]
  ],
  [
    [
      [
        "Small intestinal lining cell",
        "Liver cell",
        "Muscle cell"
      ],
      [
        "Which cell rebuilds dietary triglycerides before chylomicron release?",
        "Where is the first large carrier for a meal assembled?",
        "Which cell packs dietary lipid with ApoB-48?",
        "Intestinal cells reassemble digestion products and package them into chylomicrons."
      ]
    ],
    [
      [
        "ApoB-48",
        "ApoB-100",
        "ApoA-I"
      ],
      [
        "What supports a new chylomicron?",
        "Which scaffold stays on a chylomicron remnant?",
        "Which marker points to the intestinal route in humans?",
        "ApoB-48 stays with the intestinal particle as it loses triglycerides."
      ]
    ],
    [
      [
        "Lacteal",
        "Portal vein",
        "Thoracic duct"
      ],
      [
        "Which vessel first receives a chylomicron?",
        "What is the tiny lymph vessel inside a villus called?",
        "Which site comes before larger lymph vessels on the meal route?",
        "A lacteal collects chylomicrons from a villus."
      ]
    ],
    [
      [
        "Thoracic duct",
        "Lacteal",
        "Capillary wall"
      ],
      [
        "Which structure delivers lymph into venous blood on this route?",
        "Which passage comes after the larger lymph vessels?",
        "Where does the lymphatic leg of the journey end before a vein?",
        "The thoracic duct returns lymph carrying chylomicrons to venous blood."
      ]
    ],
    [
      [
        "Lipoprotein lipase",
        "ApoC-II",
        "ApoE"
      ],
      [
        "Which enzyme releases fatty acids at a capillary?",
        "What does ApoC-II help activate?",
        "Which catalyst helps shrink a chylomicron as muscle receives fuel?",
        "LPL hydrolyzes triglycerides. ApoC-II helps it work."
      ]
    ],
    [
      [
        "ApoE",
        "ApoB-48",
        "ApoA-I"
      ],
      [
        "What helps the liver recognize a chylomicron remnant?",
        "Which recognition signal complements the remnant’s scaffold?",
        "Loss of which signal could interfere with remnant clearance despite intact ApoB-48?",
        "ApoE supports hepatic uptake of remnants. ApoB-48 is their scaffold."
      ]
    ]
  ],
  [
    [
      [
        "VLDL",
        "Chylomicron",
        "LDL"
      ],
      [
        "What does the liver release to transport triglycerides?",
        "Which particle starts the liver-to-IDL pathway?",
        "Which liver-derived precursor is larger and richer in triglycerides than LDL?",
        "Very low-density lipoprotein carries triglycerides from the liver."
      ]
    ],
    [
      [
        "ApoB-100",
        "ApoB-48",
        "ApoA-I"
      ],
      [
        "Which scaffold persists from VLDL to LDL?",
        "Which full-length protein is made by the liver from APOB?",
        "Which protein stays on the particle through both IDL fates until uptake?",
        "ApoB-100 remains attached during remodeling."
      ]
    ],
    [
      [
        "An early stop in edited RNA",
        "Removal of part of the DNA",
        "Cleavage of circulating LDL"
      ],
      [
        "How do human intestinal cells produce shorter ApoB?",
        "Which event explains why one gene can yield two protein lengths here?",
        "What ends intestinal ApoB translation early?",
        "Intestinal RNA editing creates a stop signal without changing the gene."
      ]
    ],
    [
      [
        "GPIHBP1",
        "ApoB-100",
        "ApoE"
      ],
      [
        "Which protein brings LPL to the blood-facing capillary surface?",
        "Which molecule anchors the lipase at the delivery site?",
        "Which helper could affect where LPL sits even if the enzyme is made normally?",
        "GPIHBP1 transports and anchors LPL on capillary endothelium."
      ]
    ],
    [
      [
        "IDL",
        "HDL",
        "Chylomicron"
      ],
      [
        "Which particle is a VLDL remnant?",
        "At what stage can the liver take up the particle before LDL forms?",
        "Which intermediate can undergo further remodeling to LDL?",
        "Intermediate-density lipoprotein can return to the liver or lose more triglycerides."
      ]
    ],
    [
      [
        "A smaller particle with a higher cholesterol share",
        "A larger particle with more triglycerides",
        "A particle carrying ApoB-48"
      ],
      [
        "What results when IDL is remodeled into LDL?",
        "How does LDL compare with the VLDL it came from?",
        "What can removing triglycerides produce without adding cholesterol?",
        "Losing triglycerides shrinks the particle and increases the fraction represented by cholesterol."
      ]
    ]
  ],
  [
    [
      [
        "ApoB-100",
        "ApoB-48",
        "ApoA-I"
      ],
      [
        "What does the LDL receptor bind on ordinary LDL?",
        "Which scaffold doubles as the binding signal on LDL?",
        "Which LDL protein makes first contact with the receptor in this model?",
        "The LDL receptor recognizes a region of ApoB-100."
      ]
    ],
    [
      [
        "Receptor-mediated endocytosis",
        "Triglyceride hydrolysis",
        "RNA editing"
      ],
      [
        "What brings intact LDL into a liver cell?",
        "What process starts with binding and forms a membrane pocket?",
        "Which process allows selective entry of receptor-bound cargo?",
        "The cell folds membrane around a bound particle and internalizes it."
      ]
    ],
    [
      [
        "A membrane-bound vesicle",
        "A new chylomicron",
        "An exposed oil droplet"
      ],
      [
        "What forms when the pocket pinches off?",
        "What carries the bound pair toward the endosome?",
        "Which structure encloses LDL immediately after membrane budding?",
        "A vesicle carries LDL and its receptor into the cell."
      ]
    ],
    [
      [
        "Acidification of the endosome",
        "An increase in plasma pH",
        "LPL action in a capillary"
      ],
      [
        "What favors LDL release from its receptor?",
        "Which change frees the clamp at the unloading station?",
        "Which event separates the pair before recycling?",
        "Lower endosomal pH promotes receptor and LDL separation."
      ]
    ],
    [
      [
        "LDL receptor",
        "Cholesteryl ester cargo",
        "Intact LDL particle"
      ],
      [
        "What can return to the membrane after sorting?",
        "Which component can capture a second LDL particle?",
        "What is represented by the reusable clamp?",
        "The receptor can recycle while LDL proceeds to degradation."
      ]
    ],
    [
      [
        "Lysosome",
        "Cell surface",
        "Thoracic duct"
      ],
      [
        "Where is the LDL cargo broken down?",
        "Where do enzymes free cholesterol from its ester in this route?",
        "Which destination receives LDL after endosomal sorting?",
        "Lysosomal enzymes release cholesterol that can be used in cell membranes."
      ]
    ]
  ],
  [
    [
      [
        "ApoA-I",
        "Apo(a)",
        "ApoB-48"
      ],
      [
        "What is HDL’s principal protein?",
        "Which name is pronounced A one?",
        "Which protein helps HDL accept cholesterol from cells?",
        "ApoA-I is HDL’s main protein and differs from apo(a)."
      ]
    ],
    [
      [
        "HDL",
        "Chylomicron",
        "VLDL"
      ],
      [
        "Which family participates in reverse cholesterol transport?",
        "Which family includes differently sized particles rich in ApoA-I?",
        "Which family is relatively protein-rich compared with triglyceride-rich carriers?",
        "HDL includes diverse particles involved in moving cholesterol toward the liver."
      ]
    ],
    [
      [
        "Apo(a)",
        "ApoA-I",
        "ApoB-48"
      ],
      [
        "What extra protein distinguishes Lp(a) from ordinary LDL?",
        "Which strand appears in purple in the comparison?",
        "Which protein is bonded to ApoB-100 on Lp(a)?",
        "Apo(a) is the additional strand specific to Lp(a)."
      ]
    ],
    [
      [
        "ApoB-100",
        "ApoB-48",
        "ApoA-I"
      ],
      [
        "Which scaffold is shared by LDL and Lp(a)?",
        "What is the attachment partner of apo(a)?",
        "Which protein remains if the extra apo(a) strand is removed from an LDL-like particle?",
        "Both LDL and Lp(a) have an ApoB-100 scaffold."
      ]
    ],
    [
      [
        "A disulfide bond",
        "An RNA stop signal",
        "A triglyceride droplet"
      ],
      [
        "What links apo(a) to ApoB-100?",
        "Which connection joins two proteins on Lp(a)?",
        "What would need to be broken to sever the covalent link to the extra strand?",
        "A disulfide bond joins apo(a) and ApoB-100."
      ]
    ],
    [
      [
        "Toward the liver",
        "From the intestine into a lacteal",
        "From the liver into new VLDL"
      ],
      [
        "Which way does reverse cholesterol transport move cholesterol from tissues?",
        "Where can HDL deliver cholesterol directly?",
        "What is the overall direction when HDL passes cholesterol via other particles for hepatic uptake?",
        "HDL supports both direct and indirect routes back toward the liver."
      ]
    ]
  ],
  [
    [
      [
        "Cholesterol concentration",
        "LDL particle count",
        "Triglyceride concentration"
      ],
      [
        "What does LDL-C report?",
        "What quantity can be expressed as milligrams of LDL cholesterol per deciliter?",
        "Which measurement corresponds to the coins per fixed volume in the analogy?",
        "LDL-C measures cholesterol mass per volume assigned to the LDL fraction."
      ]
    ],
    [
      [
        "More particles with less cargo each",
        "More particles with more cargo each",
        "Fewer particles with less cargo each"
      ],
      [
        "Which change can preserve LDL-C in equal volumes?",
        "What can replace three particles with four units each while keeping the same total and increasing count?",
        "If mean cargo halves at constant LDL-C, what pattern must follow?",
        "In a fixed volume, doubling the number and halving the average cargo preserves the total."
      ]
    ],
    [
      [
        "Two units",
        "Three units",
        "Six units"
      ],
      [
        "Six particles share twelve units equally. How much per particle?",
        "Three carriers each holding four units become six equal carriers. What is the new load?",
        "If twelve one-unit loads are combined into six equal loads, what does each contain?",
        "Twelve units divided by six gives two units per particle."
      ]
    ],
    [
      [
        "Cholesterol from IDL and Lp(a)",
        "Only triglycerides from chylomicrons",
        "ApoA-I protein mass"
      ],
      [
        "What can contribute to reported LDL-C depending on method?",
        "Which cargo complicates treating LDL-C as cholesterol exclusively in ordinary LDL?",
        "Which measurement contribution can occur even when ordinary LDL is unchanged?",
        "The analytical method can include cholesterol carried by IDL and Lp(a)."
      ]
    ],
    [
      [
        "ApoB concentration",
        "HDL cholesterol alone",
        "Total plasma water"
      ],
      [
        "Which measurement offers a clue about the abundance of ApoB-containing particles?",
        "Which result reflects a structural protein carried once per ApoB particle?",
        "Which additional measurement can help when particle cholesterol loads vary?",
        "Each ApoB-containing particle has one ApoB molecule. Multiple particle families contribute."
      ]
    ],
    [
      [
        "The exact number of LDL particles",
        "The concentration reported as LDL-C",
        "The reported cholesterol mass per deciliter"
      ],
      [
        "What remains unknown from LDL-C alone?",
        "Equal LDL-C values can conceal a difference in what quantity?",
        "Which quantity requires more than a reported LDL cholesterol concentration to determine precisely?",
        "Mean cargo varies, so the same cholesterol concentration is compatible with different particle counts."
      ]
    ]
  ]
];
export const questions=Object.fromEntries(banks.map((groups,i)=>[sections[i],groups.flatMap(([[correct,a,b],[first,second,third,rationale]],j)=>
  [first,second,third].map((question,k)=>{
    const answer=(j*2+k+i)%3, choices=[a,b];
    choices.splice(answer,0,correct);
    return {id:`lipid-${i}-${j}-${k}`,topic:j,question,choices,answer,rationale,why:[]};
  })
)]));
