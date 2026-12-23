"use client";
import GuidedLearningModule from "@/components/learn/GuidedLearningModule";
import {entry, sections} from "./catalog.mjs";
import {course, lessons, teaching, sources, resources} from "./course.mjs";
import * as progressApi from "./progress.mjs";
import HeartLab from "./HeartLab";

// The transcript and the shared player belong to the same keyed lesson.
// Stop its audio synchronously on navigation, even if the browser defers cleanup.
function bindLessonAudio(transcript){
  const audio=transcript.closest("article")?.querySelector("[data-article-audio] audio");
  return ()=>audio?.pause();
}

function Cover(){
  const {guestSrc,...cover}=entry.cover;
  return <div className="ht-cover">
    <img {...cover} fetchPriority="high" sizes="(max-width:720px) 90vw, 500px" alt="Front cutaway of the heart. Two smaller chambers sit above two muscular pumps."/>
  </div>;
}
const config = {
  entry, sections, lessons, course, teaching, sources, resources, Cover, film:null,
  companionUrl:"https://www.youtube.com/watch?v=oyJ4lC0SDy8",
  eyebrow:"Cardiovascular physiology · 15–20 min",
  intro:"The tap you feel at your wrist starts in your chest. Follow a drop from your hand to your lungs and back, and see how two pumps share the work.",
  reviewTitle:"The heart in review", footer:"Cardiovascular physiology"
};
export default function Journey({transcripts={}}){
  // Only the authorized server page can supply approved narration.
  const narration=Object.fromEntries(sections.filter(id=>transcripts[id]?.trim())
    .map(id=>[id,"/learn/heart/narration/"+id]));
  return <GuidedLearningModule className="heart" module={{...config,narration}} progressApi={progressApi}
    renderActivity={id=><>
      {narration[id] && <details key={id+"-transcript"} ref={bindLessonAudio} className="rs-details"><summary>Read the narration</summary>
        <p style={{whiteSpace:"pre-line", lineHeight:1.65}}>{transcripts[id]}</p>
      </details>}
      <HeartLab key={id} id={id}/>
    </>}/>;
}
