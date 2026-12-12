"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { STORAGE_KEY, readProgress, summary } from "./progress.mjs";
import { TITLE, levelNames, sections, sectionTitles, lessonProgress } from "./catalog.mjs";

export default function RespiratoryReturn() {
  const [row, setRow] = useState(null);
  useEffect(() => {
    function read() {
      try { setRow(summary(readProgress(localStorage.getItem(STORAGE_KEY)))); }
      catch { setRow(null); }
    }
    read();
    window.addEventListener("storage", read);
    window.addEventListener("pageshow", read);
    return () => { window.removeEventListener("storage", read); window.removeEventListener("pageshow", read); };
  }, []);
  if (!row?.last && !row?.saved) return null;
  const lesson = sectionTitles[sections.indexOf(row.last)];
  return <aside aria-label="Your respiratory module" style={{paddingBlock: "1.4rem", borderBlock: "1px solid #333", display: "grid", gap: ".5rem"}}>
    <p className="nas-section-label">{row.saved ? "Saved" : "In progress"} · On this browser</p>
    <h2 style={{fontSize:"1.5rem"}}>{TITLE}</h2>
    <p>{levelNames[row.level]} · {lessonProgress(row.visited)}</p>
    <Link href={row.href} className="nas-text-link" style={{color:"var(--nas-gold-light)", paddingBlock:".65rem", justifySelf:"start"}}>{lesson ? "Continue with " + lesson : "Open saved module"} <span aria-hidden="true">→</span></Link>
  </aside>;
}
