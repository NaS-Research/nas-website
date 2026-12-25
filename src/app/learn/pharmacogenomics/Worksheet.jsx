import LearningSession from "@/components/learn/LearningSession";
import Journey from "./Journey";
import "../respiratory/respiratory.css";
import "./pgx.css";
export default function Worksheet({transcripts={}}){
 return <div className="nas-page"><LearningSession module="pharmacogenomics"><Journey transcripts={transcripts}/></LearningSession></div>;
}
