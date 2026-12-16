import Footer from "@/components/Footer";
import {completePageMetadata} from "@/lib/pageMetadata.mjs";
import {relatedLearningModules} from "@/lib/publicLearningModules.mjs";
import {entry} from "./catalog.mjs";
import Journey from "./Journey";
import SuggestedModules from "@/components/learn/SuggestedModules";
import bronchialTree from "../respiratory/tree-640.webp";
import {STUDIO_LIBRARY_THUMBNAILS} from "@/lib/anatomy-studio/studio-library-thumbnails.mjs";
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

export default function AlbuterolPage() {
  return <div className="nas-page">
    <Journey images={images}/>
    <SuggestedModules modules={relatedLearningModules(entry)} />
    <Footer/>
  </div>;
}
