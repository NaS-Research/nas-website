import PublishedReferences from '@/components/clinical-library/PublishedReferences';
import LearningSession from "@/components/learn/LearningSession";
import Footer from "@/components/Footer";
import SuggestedModules from "@/components/learn/SuggestedModules";
import {PUBLIC_STUDIO_MODELS} from "@/lib/anatomy-studio/public-registry.mjs";
import {completePageMetadata} from "@/lib/pageMetadata.mjs";
import {relatedLearningModules} from "@/lib/publicLearningModules.mjs";
import {entry} from "./catalog.mjs";
import SalivaJourney from "./Journey";
import "../respiratory/respiratory.css";
import "./saliva.css";

export const metadata = completePageMetadata({
  title: entry.title + " | NaS Institute",
  description: entry.description,
  alternates: {canonical: entry.href},
  openGraph: {url: entry.href, images: [{url: entry.cover.src, width: entry.cover.width, height: entry.cover.height,
    alt: "Side profile with a cutaway showing three major salivary glands"}]},
});

const model = PUBLIC_STUDIO_MODELS.find(({id}) => id === "parotid-acinus-and-duct-cutaway");

export default function SalivaPage() {
  return <div className="nas-page">
    <LearningSession module="saliva"><SalivaJourney model={model}/></LearningSession>
    <PublishedReferences from="module:saliva"/>
    <SuggestedModules modules={relatedLearningModules(entry)}/>
    <Footer/>
  </div>;
}
