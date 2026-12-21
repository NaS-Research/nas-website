import PublishedReferences from '@/components/clinical-library/PublishedReferences';
import LearningSession from "@/components/learn/LearningSession";
import Footer from "@/components/Footer";
import SuggestedModules from "@/components/learn/SuggestedModules";
import {completePageMetadata} from "@/lib/pageMetadata.mjs";
import {relatedLearningModules} from "@/lib/publicLearningModules.mjs";
import {entry} from "./catalog.mjs";
import LipidJourney from "./Journey";
import "../respiratory/respiratory.css";
import "./lipids.css";

export const metadata = completePageMetadata({
  title: entry.title + " | NaS Institute",
  description: entry.description,
  alternates: {canonical: entry.href},
  openGraph: {url: entry.href, images: [{url: entry.cover.src, width: entry.cover.width, height: entry.cover.height,
    alt: "Lipoprotein cross section"}]},
});


export default function LipidPage() {
  return <div className="nas-page">
    <LearningSession module="lipoproteins"><LipidJourney/></LearningSession>
    <PublishedReferences from="module:lipoproteins"/>
    <SuggestedModules modules={relatedLearningModules(entry)}/>
    <Footer/>
  </div>;
}
