import LearningSession from "@/components/learn/LearningSession";
import Footer from "@/components/Footer";
import SuggestedModules from "@/components/learn/SuggestedModules";
import {relatedLearningModules} from "@/lib/publicLearningModules.mjs";
import {entry} from "./catalog.mjs";
import Journey from "./Journey";
import "../respiratory/respiratory.css";
import "./practice.css";
import "./comparison.css";

export default function Worksheet({transcripts}){
  return <div className="nas-page">
    <LearningSession module="pharmacy-practice"><Journey transcripts={transcripts}/></LearningSession>
    <SuggestedModules modules={relatedLearningModules(entry)}/>
    <Footer/>
  </div>;
}
