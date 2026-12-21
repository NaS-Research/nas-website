import PublishedReferences from '@/components/clinical-library/PublishedReferences';
import {lessonWords,libraryRelations} from '@/lib/clinical-relations/server';
import LearningSession from "@/components/learn/LearningSession";
import Footer from "@/components/Footer";
import SuggestedModules from "@/components/learn/SuggestedModules";
import { completePageMetadata } from "@/lib/pageMetadata.mjs";
import { relatedLearningModules } from "@/lib/publicLearningModules.mjs";
import { entry } from "./catalog.mjs";
import ReflexJourney from "./Journey";
import "../respiratory/respiratory.css";
export const metadata = completePageMetadata({
  title: entry.title + " | NaS Institute",
  description: entry.description,
  alternates: {
    canonical: entry.href
  },
  openGraph: {
    url: entry.href,
    images: [{
      url: entry.cover.src,
      width: entry.cover.width,
      height: entry.cover.height,
      alt: "Fingertips near the rim of a hot pan"
    }]
  }
});
export default function ReflexPage() {
  const terms=lessonWords(libraryRelations());
  return <div className="nas-page">
    <LearningSession module="withdrawal-reflex"><ReflexJourney terms={terms} /></LearningSession>
    <PublishedReferences from="module:withdrawal-reflex" exclude={terms.map(t=>t.href).filter(Boolean)}/>
    <SuggestedModules modules={relatedLearningModules(entry)} />
    <Footer />
  </div>;
}
