import Footer from "@/components/Footer";
import SuggestedModules from "@/components/learn/SuggestedModules";
import {completePageMetadata} from "@/lib/pageMetadata.mjs";
import {relatedLearningModules} from "@/lib/publicLearningModules.mjs";
import {entry} from "./catalog.mjs";
import Journey from "./Journey";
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

export default function AlbuterolPage() {
  return <div className="nas-page">
    <Journey/>
    <SuggestedModules modules={relatedLearningModules(entry)} />
    <Footer/>
  </div>;
}
