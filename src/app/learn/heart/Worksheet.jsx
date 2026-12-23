import LearningSession from "@/components/learn/LearningSession";
import Footer from "@/components/Footer";
import Journey from "./Journey";
import "../respiratory/respiratory.css";
import "./heart.css";
export default function Worksheet({transcripts}){
  return <div className="nas-page">
    <LearningSession module="heart"><Journey transcripts={transcripts}/></LearningSession>
    <Footer/>
  </div>;
}
