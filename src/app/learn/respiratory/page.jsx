import { HOME_MODEL_ROSTER } from "@/lib/anatomy-studio/home-model-roster.mjs";
import { relatedLearningModules } from "@/lib/publicLearningModules.mjs";
import { completePageMetadata } from "@/lib/pageMetadata.mjs";
import Footer from "@/components/Footer";
import { entry } from "./catalog.mjs";
import { buildModulePractice } from "./questions.mjs";
import Journey from "./Journey";
import compactTree from "./tree-640.webp";
import detailedTree from "./tree-1440.webp";
import breathing from "./quiet-breath.webp";
import rest from "./quiet-rest.jpg";
import barrier from "./air-blood-barrier.webp";
import "./respiratory.css";

export const metadata = completePageMetadata({
  title: entry.title + " | NaS Institute",
  description: entry.description,
  alternates: { canonical: entry.href },
  openGraph: {
    url: entry.href,
    images: [{ url: "/anatomy-release-preview/editorial/lungs-editorial-borderless-v2.webp", width: 1612, height: 1210, alt: "Human lungs and airway viewed from the front" }],
  },
});

// Reuse the same public cutaway and still already delivered on the homepage.
const acinus = HOME_MODEL_ROSTER.find(model => model.id === "alveolar-acinus");

export default function RespiratoryPage() {
  // Only the selected practice items cross the server / client boundary.
  const art = {
    tree: compactTree.src, detail: detailedTree.src,
    barrier: barrier.src, breathing: breathing.src, rest: rest.src,
    lungs: "/anatomy-release-preview/editorial/lungs-editorial-borderless-v2.webp",
  };
  return <div className="nas-page">
    <Journey art={art} acinus={acinus} practice={buildModulePractice()} relatedModules={relatedLearningModules(entry)} />
    <Footer />
  </div>;
}
