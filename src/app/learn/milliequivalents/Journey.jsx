"use client";
import GuidedLearningModule from "@/components/learn/GuidedLearningModule";
import {entry,sections} from "./catalog.mjs";
import {course,lessons,sources,teaching,resources} from "./course.mjs";
import * as progressApi from "./progress.mjs";
import Activity from "./Activity";
function Cover(){
 return <img src={entry.cover.src} width="1440" height="1440" alt="A paper ticket roll unspools on the lab desk." />;
}
const config={
  entry,sections,lessons,course,teaching,sources,resources,Cover,
  film:null, // Only enable the shared film controls after the public companion URL is confirmed.
  eyebrow:"Pharmaceutical Calculations · 15–20 min",
  intro:"Count the ion, then count its charge. Follow a salt from the balance to a named ion, then reverse the calculation.",
  reviewTitle:"Milliequivalents in review",footer:"Pharmaceutical Calculations · Part 1"
};

// Release the current lesson's audio immediately when its panel unmounts.
function stopOnExit(node){
  const player=node.closest("article")?.querySelector("[data-article-audio] audio");
  return ()=>player?.pause();
}
function Transcript({text}){
  return <details ref={stopOnExit} className="rs-details">
    <summary>Read the narration</summary>
    <p style={{whiteSpace:"pre-line",lineHeight:1.65}}>{text}</p>
  </details>;
}

export default function Journey({transcripts={}}){
  const narration=Object.fromEntries(sections.filter(id=>transcripts[id])
    .map(id=>[id,entry.href+"/narration/"+id]));
 return <GuidedLearningModule className="meq" module={{...config,narration}} progressApi={progressApi} renderActivity={id=><>
      {narration[id] && <Transcript key={id+"-text"} text={transcripts[id]}/>}
      <Activity key={id} id={id}/>
    </>}/>;
}
