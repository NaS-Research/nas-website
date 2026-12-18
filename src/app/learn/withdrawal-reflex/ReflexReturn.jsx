"use client";

import Link from "next/link";
import { entry, sections, resumeHref } from "./catalog.mjs";
import useReflexProgress from "./useReflexProgress";
export default function ReflexReturn() {
  const p = useReflexProgress();
  if (!p?.saved && p?.last == null) return null;
  return <aside className="respiratory-return" aria-label="Your withdrawal reflex module">
  <p className="nas-section-label">{p.saved ? "Saved" : "In progress"} · On this browser</p>
  <h2>{entry.title}</h2><p>{p.visited.length} of {sections.length} lessons visited</p>
  <Link href={resumeHref(p)} className="nas-text-link">{p.last == null ? "Open saved module" : "Continue with lesson " + (p.last + 1)} →</Link>
 </aside>;
}
