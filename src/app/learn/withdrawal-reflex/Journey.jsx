"use client";

import {useLearningSession} from "@/components/learn/LearningSession";
import { useEffect, useRef, useState } from "react";
import { BookmarkIcon } from "@heroicons/react/24/outline";
import { BookmarkIcon as Filled } from "@heroicons/react/24/solid";
import { useArticleDockVisibility } from "@/components/research/ArticleDockVisibility";
import { mountLesson } from "./lesson";
import { entry } from "./catalog.mjs";
export default function Journey() {
  const session=useLearningSession();
  const host = useRef(null);
  const [saved, setSaved] = useState(false);
  const dock = useArticleDockVisibility();
  const visible = dock.active && dock.visible;
  const Icon = saved ? Filled : BookmarkIcon;
  const label = saved ? "Remove saved module" : "Save module for later";
  useEffect(() => {
    const el = host.current;
    return mountLesson(el.shadowRoot || el.attachShadow({
      mode: "open"
    }), setSaved, session);
  }, [session]);
  return <div data-module-page style={{
    position: "relative"
  }}>
   <div aria-hidden="true" data-module-reading style={{
      position: "absolute",
      top: 360
    }} />
   <div ref={host}><h1>{entry.title}</h1><p>{entry.description}</p></div>
   <aside className="personal-tools personal-tools--module-bookmark" aria-label="Module bookmark" data-reading-dock-visible={visible} aria-hidden={!visible} inert={!visible}>
     <button type="button" onClick={() => host.current?.shadowRoot?.getElementById("save")?.click()} aria-pressed={saved} aria-label={label} title={label}><Icon aria-hidden="true" /></button>
   </aside>
 </div>;
}
