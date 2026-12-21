import PublishedReferences from '@/components/clinical-library/PublishedReferences';
import {releasedNarration} from "./releasedNarration";
import {memberClient} from "./access";
import LearningSession from "@/components/learn/LearningSession";
import { relatedLearningModules } from "@/lib/publicLearningModules.mjs";
import { completePageMetadata } from "@/lib/pageMetadata.mjs";
import Footer from "@/components/Footer";
import SuggestedModules from "@/components/learn/SuggestedModules";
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

// Still from the published alveolar acinus model with Anatomy Studio lighting.
const acinus = {
  image: "/learn/respiratory/acinus-studio-fd89e1c86067df2f.webp",
  alt: "Alveolar acinus cutaway showing the inlet bronchiole, air sacs, and surrounding blood vessels.",
};

export default async function RespiratoryPage() {
  // Only the selected practice items cross the server / client boundary.
  const art = {
    tree: compactTree.src, detail: detailedTree.src,
    barrier: barrier.src, breathing: breathing.src, rest: rest.src,
    lungs: "/anatomy-release-preview/editorial/lungs-editorial-borderless-v2.webp",
  };
  const client=await memberClient();
  return <div className="nas-page">
    <LearningSession module="respiratory"><Journey transcripts={await releasedNarration(client)} art={art} acinus={acinus} practice={buildModulePractice()} /></LearningSession>
    <PublishedReferences from="module:respiratory"/>
    <SuggestedModules modules={relatedLearningModules(entry)} />
    <Footer />
  </div>;
}
