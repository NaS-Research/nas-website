import LearningSession from "@/components/learn/LearningSession";
import Footer from "@/components/Footer";
import Journey from "./Journey";
import "../respiratory/respiratory.css";
import "./insulin.css";

export default function Worksheet({transcripts,children}){
 return <div className="nas-page">
  <LearningSession module="insulin"><Journey transcripts={transcripts}/></LearningSession>
  {children}
  <Footer/>
 </div>;
}
