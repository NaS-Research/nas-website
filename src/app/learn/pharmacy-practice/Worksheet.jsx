import LearningSession from "@/components/learn/LearningSession";
import Footer from "@/components/Footer";
import SuggestedModules from "@/components/learn/SuggestedModules";
import {relatedLearningModules} from "@/lib/publicLearningModules.mjs";
import {entry} from "./catalog.mjs";
import {getCoreDrug} from "@/data/drugLibrary";
import {released} from "@/lib/clinical-relations/publication.mjs";
import Journey from "./Journey";
import "../respiratory/respiratory.css";
import "./practice.css";
import "./comparison.css";

export default function Worksheet({transcripts}){
  const reference = getCoreDrug('acetaminophen');
  const contextualDrugs = released(reference) ? [{slug:reference.slug}] : [];
  return <div className="nas-page">
    <LearningSession module="pharmacy-practice"><Journey transcripts={transcripts} contextualDrugs={contextualDrugs}/></LearningSession>
    <SuggestedModules modules={relatedLearningModules(entry)}/>
    <Footer/>
  </div>;
}
