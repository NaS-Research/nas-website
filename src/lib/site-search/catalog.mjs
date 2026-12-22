import {researchItems} from "../../data/researchLibrary.js";
import {coreDrugs} from "../../data/drugLibrary.js";
import {pharmacyLessons} from "../../data/pharmacyLearning.js";
import {publicLearningModules} from "../publicLearningModules.mjs";
import {publicStudioSearchRecords} from "../anatomy-studio/public-model-discovery.mjs";
import {createSearchIndex, publicRecord} from "./engine.mjs";

// These landing pages are already linked in public navigation or the public sitemap.
// Never discover routes by crawling the filesystem. Studio uses its explicit public guest roster.
const pages = [
  {href:"/research",title:"Research library",category:"Research",description:"Explore NaS publications, research notes, releases, and essays.",keywords:["genomics","drug discovery","scientific infrastructure"]},
  {href:"/research/areas",title:"Research areas",category:"Research",description:"Explore the scientific areas studied at NaS."},
  {href:"/products",title:"Products",category:"Products",description:"Tools for research and healthcare, including NaS Denials."},
  {href:"/products/3d-collections",title:"3D Collections",category:"Products",description:"Browse interactive collections in NaS 3D Studio, starting with the Milky Way.",keywords:["3D models","3D assets"]},
  {href:"/products/milky-way",title:"The Milky Way Collection",category:"Products",description:"Explore 3D models of the galaxy, planets, moons and small bodies.",keywords:["astronomy","solar system"]},
  {href:"/products#denials",title:"NaS Denials",category:"Products",description:"An evidence-linked workbench in development for specialty denial cases and human-reviewed appeals.",keywords:["hospital billing","insurance","healthcare operations"]},
  {href:"/institute/library",title:"Learning Library",category:"Learning",description:"Find study guides across mechanisms, medicines, and care.",keywords:["NaS Institute","study guides","biology","life sciences","pharmacy"]},
  {href:"/institute/3d-studio",title:"3D Studio",category:"Models",description:"Explore anatomy, medicines, devices, and space in 3D.",keywords:["anatomy studio","anatomy","human atlas","medicines","devices","biobank","organs","biological models","astronomy","heart","brain"]},
  {href:"/institute/resources#interactive-library",title:"Interactive Library",category:"Learning",description:"Preview visual learning experiences in cardiac conduction, receptor action, and DNA.",keywords:["interactive modules","agonist antagonist","activate block","electrical system","models"]},
  {href:"/institute/drug-library",title:"Drug Library",category:"Learning",description:"Explore medicines, mechanisms, uses, and safety.",keywords:["pharmacology","receptors"]},
  {href:"/institute/pharmacy/review",title:"Pharmacy Knowledge Review",category:"Learning",description:"Practice mechanisms, clinical reasoning, calculations, and counseling."},
  {href:"/institute/watch",title:"Films from NaS Research",category:"Learning",description:"Watch science films and lectures from NaS.",keywords:["videos","youtube"]},
  {href:"/about",title:"About NaS Research",category:"NaS",description:"Our purpose and approach to work in the life sciences."},
  {href:"/support",title:"Work with NaS",category:"NaS",description:"Bring a question, an idea, or expertise to share."},
];
const slug = value => typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
// Only explicit public catalogues enter the index.
// Explicit status guards additionally exclude any later draft/private entries.
export const publicSearchIndex = createSearchIndex([
  ...pages,
  ...publicStudioSearchRecords,
  ...publicLearningModules.map(({href, title, description, topics}) => ({
    href, title, category:"Learning", description, keywords:topics,
  })),
  ...researchItems.filter(item => publicRecord(item) && slug(item.slug)).map(item => ({
    href:"/research/"+item.slug,title:item.title,category:item.type,description:item.abstract || "",
    keywords:[item.area,"research"],
  })),
  ...coreDrugs.filter(item => publicRecord(item) && slug(item.slug)).map(item => ({
    href:"/institute/drug-library/"+item.slug,title:item.generic,category:"Drug Library",
    description:item.therapeuticClass || item.className || item.category,
    keywords:[item.brand,item.category,item.therapeuticClass],
  })),
  ...pharmacyLessons.filter(item => publicRecord(item) && slug(item.slug)).map(item => ({
    href:"/institute/pharmacy/"+item.slug,title:item.title,category:"Study guides",description:item.description,keywords:[item.collection],
  })),
]);
