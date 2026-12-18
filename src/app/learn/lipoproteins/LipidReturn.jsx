"use client";

import Link from "next/link";
import {entry, sections} from "./catalog.mjs";
import {lessons} from "./course.mjs";
import {resumeHref} from "./progress.mjs";
import useLipidProgress from "./useLipidProgress";

export default function LipidReturn() {
  const progress = useLipidProgress();
  if (!progress?.last && !progress?.saved) return null;
  const lesson = lessons[sections.indexOf(progress.last)];

  return <aside aria-label="Your lipoprotein module" className="respiratory-return">
    <p className="nas-section-label">{progress.saved ? "Saved" : "In progress"} · On this browser</p>
    <h2>{entry.title}</h2>
    <p>{progress.visited.length} of {sections.length} lessons visited</p>
    <Link href={resumeHref(progress)} className="nas-text-link">
      {lesson ? "Continue with " + lesson.tab : "Open saved module"} <span aria-hidden="true">→</span>
    </Link>
  </aside>;
}
