import PublishedReferences from '@/components/clinical-library/PublishedReferences';
import LearningSession from "@/components/learn/LearningSession";
import Footer from "@/components/Footer";
import {completePageMetadata} from "@/lib/pageMetadata.mjs";
import {relatedLearningModules} from "@/lib/publicLearningModules.mjs";
import {entry} from "./catalog.mjs";
import Journey from "./Journey";
import SuggestedModules from "@/components/learn/SuggestedModules";
import bronchialTree from "../respiratory/tree-640.webp";
import {STUDIO_LIBRARY_THUMBNAILS} from "@/lib/anatomy-studio/studio-library-thumbnails.mjs";
import {PUBLIC_STUDIO_MODELS} from "@/lib/anatomy-studio/public-registry.mjs";
import "../respiratory/respiratory.css";
import "./albuterol.css";

export const metadata = completePageMetadata({
  title: entry.title + " | NaS Institute",
  description: entry.description,
  alternates: {canonical: entry.href},
  openGraph: {url: entry.href, images: [{
    url: entry.cover.src, width: entry.cover.width, height: entry.cover.height, alt: "Metered-dose inhaler",
  }]},
});

const images = {
  tree: bronchialTree.src,
  acinus: "/learn/respiratory/acinus-studio-fd89e1c86067df2f.webp",
  receptor: STUDIO_LIBRARY_THUMBNAILS["beta2-adrenergic-receptor"],
  lungs: "/anatomy-release-preview/editorial/lungs-editorial-borderless-v2.webp",
};

const modelIds = {
  tree: "bronchial-tree",
  acinus: "alveolar-acinus",
  receptor: "beta2-adrenergic-receptor",
  lungs: "lungs",
};
const models = Object.fromEntries(Object.entries(modelIds).map(([key, id]) =>
  [key, PUBLIC_STUDIO_MODELS.find(model => model.id === id)]
));

export default function AlbuterolPage() {
  return <div className="nas-page">
    <LearningSession module="albuterol"><Journey images={images} models={models}/></LearningSession>
    <PublishedReferences from="module:albuterol"/>
    <SuggestedModules modules={relatedLearningModules(entry)} />
    <Footer/>
  </div>;
}
