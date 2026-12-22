"use client";
import GuidedLearningModule from "@/components/learn/GuidedLearningModule";
import {entry, sections} from "./catalog.mjs";
import {course, lessons, teaching, sources, resources} from "./course.mjs";
import * as progressApi from "./progress.mjs";
import Activity from "./Activity";

// The transcript and the shared player belong to the same keyed lesson.
// Stop its audio synchronously on navigation, even if the browser defers cleanup.
function bindLessonAudio(transcript){
  const audio=transcript.closest("article")?.querySelector("[data-article-audio] audio");
  return ()=>audio?.pause();
}

function Cover(){
  return <img src={entry.cover.src} width="1440" height="1440" alt="A gold insulin molecule meets a blue receptor on the surface of a cell."/>;
}
const config = {
  entry, sections, lessons, course, teaching, sources, resources, Cover, film:null,
  companionUrl:"https://www.youtube.com/watch?v=I1654iEvpw4",
  eyebrow:"Endocrinology · Part 1 · 12–16 min",
  intro:"Jordan finds insulin in his pharmacy bag and asks, “Does this mean I did something wrong?” Go back to breakfast to see what changed, then return to the counter with him.",
  reviewTitle:"Insulin in review", footer:"Endocrinology · Part 1"
};
export default function Journey({transcripts={}}){
  // Only the authorized server page can supply approved narration.
  const narration=Object.fromEntries(sections.filter(id=>transcripts[id]?.trim())
    .map(id=>[id,"/learn/insulin/narration/"+id]));
  return <GuidedLearningModule className="insulin" module={{...config,narration}} progressApi={progressApi}
    renderActivity={id=><>
      {narration[id] && <details ref={bindLessonAudio} className="rs-details"><summary>Read the narration</summary>
        <p style={{whiteSpace:"pre-line", lineHeight:1.65}}>{transcripts[id]}</p>
      </details>}
      <Activity key={id} id={id}/>
    </>}/>;
}
