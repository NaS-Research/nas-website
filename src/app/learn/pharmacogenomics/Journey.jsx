"use client";
import GuidedLearningModule from "@/components/learn/GuidedLearningModule";
import {entry,sections} from "./catalog.mjs";
import {lessons,teaching,course,sources,resources} from "./course.mjs";
import * as progressApi from "./progress.mjs";
import {film} from "./film.mjs";
import Activity from "./Activity";
function Cover(){return <div className="pg-cover">
  <div className="pg-image"><img src={entry.cover.src} srcSet={entry.cover.srcSet} sizes="(max-width: 560px) 91vw, (max-width: 1040px) 44vw, 512px" width="2400" height="2400" fetchPriority="high" alt="A DNA report tucked into a dark teal folio stamped with a gold double helix."/></div>

</div>}
const config={entry,sections,lessons,teaching,course,sources,resources,Cover,film,
 eyebrow:"Pharmacogenomics · Part 1 · 12–15 min",
 intro:"“It says my DNA results are ready. Ready for who?” Simone is imagining the message she might get after a cheek swab. Before she decides, follow two paths her results could take.",
 reviewTitle:"Simone’s three questions",footer:"Pharmacogenomics · Part 1"};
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
    .map(id=>[id,"/learn/pharmacogenomics/narration/"+id]));
 return <GuidedLearningModule className="pgx" module={{...config,narration}} progressApi={progressApi} renderActivity={id=><>
      {narration[id] && <Transcript key={id+"-text"} text={transcripts[id]}/>}
      <Activity key={id} id={id}/>
    </>}/>;
}
