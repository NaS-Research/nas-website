"use client";
import Link from "next/link";
import useRespiratoryProgress from "./useRespiratoryProgress";
import { TITLE, levelNames, sections, sectionTitles, lessonProgress } from "./catalog.mjs";

export default function RespiratoryReturn() {
  const row = useRespiratoryProgress();
  if (!row?.last && !row?.saved) return null;
  const lesson = sectionTitles[sections.indexOf(row.last)];
  return <aside aria-label="Your respiratory module" className="respiratory-return">
    <p className="nas-section-label">{row.saved ? "Saved" : "In progress"} · On this browser</p>
    <h2>{TITLE}</h2>
    <p>{levelNames[row.level]} · {lessonProgress(row.visited)}</p>
    <Link href={row.href} className="nas-text-link">{lesson ? "Continue with " + lesson : "Open saved module"} <span aria-hidden="true">→</span></Link>
  </aside>;
}
