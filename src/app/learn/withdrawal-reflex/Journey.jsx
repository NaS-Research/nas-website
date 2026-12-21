"use client";

import {useLearningSession} from "@/components/learn/LearningSession";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BookmarkIcon } from "@heroicons/react/24/outline";
import { BookmarkIcon as Filled } from "@heroicons/react/24/solid";
import { useArticleDockVisibility } from "@/components/research/ArticleDockVisibility";
import { mountLesson } from "./lesson";
import ArticleAudioPlayer from "@/components/research/anatomy-release-preview/ArticleAudioPlayer";
import { entry, libraryCover } from "./catalog.mjs";
import narration from "./narration.json";

// Keep the shared player in the light DOM so its styles and floating dock work
// when the lesson markup is replaced inside the shadow root.
function LessonAudio({lesson, track}) {
  const slot = useRef(null);
  useLayoutEffect(() => {
    const audio = slot.current.querySelector("audio");
    return () => audio?.pause();
  }, []);
  return <div slot="narration" ref={slot} role="group" aria-label={lesson.title}>
    <ArticleAudioPlayer src={track.src} title={lesson.title} cover={libraryCover.thumbnail}
      contentType="lesson" hideInlineShare allowDockClose />
    <details style={{maxWidth:680, marginTop:"1rem"}}>
      <summary style={{cursor:"pointer", minHeight:44, lineHeight:"44px"}}>Read the narration</summary>
      <p style={{whiteSpace:"pre-line", lineHeight:1.65}}>{track.transcript}</p>
    </details>
  </div>;
}

export default function Journey({terms}) {
  const session=useLearningSession();
  const host = useRef(null);
  const [lesson, setLesson] = useState(null);
  const track = lesson && narration[lesson.key];
  const [saved, setSaved] = useState(false);
  const dock = useArticleDockVisibility();
  const visible = dock.active && dock.visible;
  const Icon = saved ? Filled : BookmarkIcon;
  const label = saved ? "Remove saved module" : "Save module for later";
  useEffect(() => {
    const el = host.current;
    return mountLesson(el.shadowRoot || el.attachShadow({
      mode: "open"
    }), setSaved, session, setLesson, terms);
  }, [session,terms]);
  return <div data-module-page style={{
    position: "relative"
  }}>
   <div aria-hidden="true" data-module-reading style={{
      position: "absolute",
      top: 360
    }} />
   <div ref={host}><h1>{entry.title}</h1><p>{entry.description}</p>
     {track?.src && track.transcript && <LessonAudio key={lesson.key} lesson={lesson} track={track}/>}
   </div>
   <aside className="personal-tools personal-tools--module-bookmark" aria-label="Module bookmark" data-reading-dock-visible={visible} aria-hidden={!visible} inert={!visible}>
     <button type="button" onClick={() => host.current?.shadowRoot?.getElementById("save")?.click()} aria-pressed={saved} aria-label={label} title={label}><Icon aria-hidden="true" /></button>
   </aside>
 </div>;
}
