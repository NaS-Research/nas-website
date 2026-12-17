"use client";

import Link from "next/link";
import {entry, sections} from "./catalog.mjs";
import {lessons} from "./course.mjs";
import {resumeHref} from "./progress.mjs";
import useSaturnProgress from "./useSaturnProgress";

export default function SaturnReturn() {
  const progress = useSaturnProgress();
  if (!progress?.last && !progress?.saved) return null;
  const lesson = lessons[sections.indexOf(progress.last)];

  return <aside aria-label="Your Saturn module" className="respiratory-return">
    <p className="nas-section-label">{progress.saved ? "Saved" : "In progress"} · On this browser</p>
    <h2>{entry.title}</h2>
    <p>{progress.visited.length ? "Lesson visited" : "1 lesson"}</p>
    <Link href={resumeHref(progress)} className="nas-text-link">
      {lesson ? "Continue with " + lesson.tab : "Open saved module"} <span aria-hidden="true">→</span>
    </Link>
  </aside>;
}
