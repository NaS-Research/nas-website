"use client";
import GuidedLearningModule from "@/components/learn/GuidedLearningModule";
import {entry,sections,MEDIA_ROOT} from "./catalog.mjs";
import {course,lessons,teaching} from "./course.mjs";
import * as progressApi from "./progress.mjs";
import Activity from "./Activity";

function Cover(){
  return <img src={entry.cover.src} width={1920} height={1080} alt={config.coverAlt}/>;
}
const config={
  entry, sections, lessons, course, teaching, Cover,
  companionUrl:"https://www.youtube.com/watch?v=yqZVDfGc3Lc",
  eyebrow:"Pharmacy · 30–40 min",
  intro:"Maya is about to pick up a prescription. One question about her cold medicine changes what happens next. Follow the decisions pharmacists make at the counter, in a hospital and beyond.",
  coverAlt:"A hand sets a cold medicine carton beside Maya’s prescription at the pharmacy counter.",
  footer:"Pharmacy practice", reviewTitle:"The practice of pharmacy in review",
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

export default function Journey({transcripts={},contextualDrugs}){
  const narration=Object.fromEntries(sections.filter(id=>transcripts[id])
    .map(id=>[id,MEDIA_ROOT+"/narration/"+id]));
  return <GuidedLearningModule module={{...config,narration,contextualDrugs}} className="rx-practice" progressApi={progressApi}
    renderActivity={id=><>
      {narration[id] && <Transcript key={id+"-text"} text={transcripts[id]}/>}
      <Activity id={id} key={id}/>
    </>}/>;
}
