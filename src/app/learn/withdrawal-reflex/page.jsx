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
  return <div className="nas-page">
    <LearningSession module="withdrawal-reflex"><ReflexJourney /></LearningSession>
    <SuggestedModules modules={relatedLearningModules(entry)} />
    <Footer />
  </div>;
}
