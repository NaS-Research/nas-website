"use client";

import {useEffect, useRef, useState} from "react";
import {BookmarkIcon} from "@heroicons/react/24/outline";
import {BookmarkIcon as SavedBookmarkIcon} from "@heroicons/react/24/solid";
import {useArticleDockVisibility} from "@/components/research/ArticleDockVisibility";
import {TITLE, sections, sectionTitles, lessonNumber, lessonPosition, lessonProgress} from "./catalog.mjs";
import {classes, references, readings, films, watch} from "./course.mjs";
import {initial, MODULE_TRACK, STORAGE_KEY, parseModuleAnchor, readModuleProgress, moduleProgressSummary, mutate, changeActivity, changeAnswer, checkState} from "./progress.mjs";
import {Icon, LessonNumber} from "./UI";
import {Film, Anatomy, AirwayResources} from "./Airways";
import {RespiratoryVideos} from "./RespiratoryVideos";
import {Breathing} from "./Mechanics";
import {Exchange} from "./Exchange";
import {Practice, Review} from "./Practice";

function Reading({index}) {
  return <details className="rs-details rs-sources">
    <summary>Sources and further reading</summary>
    <div>
      <ul>{readings[MODULE_TRACK][index].map(name => {
        const [source, title, url] = references[name];
        return <li key={name}><a href={url} target="_blank" rel="noopener noreferrer">{title} <Icon name="open" size={14}/><span className="rs-sr"> (opens in a new tab)</span></a><span>{source}</span></li>;
      })}</ul>
      <p className="rs-small">NaS Institute · 12 December 2026</p>
    </div>
  </details>;
}

function Overview({course, track, questions, art, go, anchorState, linkOnly, relatedModules}) {
  const counts = checkState(track, Object.values(questions).flat());
  const started = !!anchorState.last;
  return <>
    <section className="rs-hero">
      <div className="rs-hero-body">
        <p className="rs-eyebrow">Respiratory <span>·</span> {course.time}</p>
        <h1 tabIndex={-1}>{TITLE}</h1>
        <p className="rs-lead" aria-live="polite">{course.lead}</p>
        <div className="rs-actions">
          <button className="rs-button" onClick={() => go(anchorState.last || sections[0])}>
            {started ? "Continue learning" : "Start learning"} <Icon/>
          </button>
          {linkOnly ?
            <a className="rs-link" href={watch(films.tree)} rel="noopener noreferrer" target="_blank"><Icon name="play" size={16}/> Watch film · 3:15<span className="rs-sr"> on YouTube (opens in a new tab)</span></a> :
            <button className="rs-link" onClick={() => go("airways", {play:true})}><Icon name="play" size={16}/> Watch film · 3:15</button>}
        </div>
        {started && <p className="rs-resume">Pick up at {sectionTitles[sections.indexOf(anchorState.last)]} · {counts.reviewed}/{counts.total} answers checked</p>}
      </div>
      <figure className="rs-hero-figure">
        <div className="rs-art">
          <img className="rs-lungs" width="1612" height="1210" src={art.lungs} fetchPriority="high"
            alt="Two lungs seen from the front with the trachea and main bronchi visible between them."/>
        </div>
      </figure>
    </section>
    <RespiratoryVideos current="tree" choose={film=>go("airways", {film, play:true})}/>
    <section className="rs-path" data-module-reading aria-labelledby="rs-path-title">
      <div className="rs-split">
        <div>
          <p className="rs-eyebrow">Lessons {lessonNumber(0)}–{lessonNumber(sections.length - 1)}</p>
          <h2 id="rs-path-title">What you’ll learn</h2>
        </div>
        <p className="rs-small">{lessonProgress(anchorState.visited)} · {counts.total} practice questions</p>
      </div>
      <div className="rs-outcomes">
        {sections.map((s,i) => {
          const row = checkState(track, questions[s]);
          const status = row.reviewed ? row.reviewed + "/" + row.total + " checked" :
            track.progress.visited.includes(s) ? "Visited" : "Open lesson";
          return <button key={s} onClick={() => go(s)}>
            <LessonNumber className="rs-section-no" index={i}/>
            <span><strong>{course.headings[i]}</strong><small>{course.objectives[i]}</small></span>
            <span className="rs-detail">{status}</span><Icon/>
          </button>;
        })}
      </div>
      {started && <button className="rs-link" onClick={()=>go("review")}>Review my practice <Icon/></button>}
      <p className="rs-small rs-disclaimer">Your place and answers stay on this browser.</p>
    </section>
    {relatedModules.length > 0 && <section className="rs-path" aria-labelledby="rs-related-modules">
      <h2 id="rs-related-modules">Related modules</h2>
      <div className="rs-related">
        {relatedModules.map(module => <div key={module.href}>
          <h3><a className="rs-link" href={module.href}>{module.title} <Icon/></a></h3>
          <p>{module.description}</p>
        </div>)}
      </div>
    </section>}
  </>;
}

function Lesson({course, section, track, questions, art, acinus, base, go, play, update, answer, linkOnly}) {
  const index = sections.indexOf(section), isCase = section === "case";
  const counts = checkState(track, Object.values(questions).flat());
  return <article className="rs-lesson">
    <nav className="rs-steps" aria-label="Lessons">
      {sections.map((id, n) => <button key={id} aria-current={id === section ? "step" : undefined} onClick={() => go(id)}>
        <LessonNumber index={n}/>{sectionTitles[n]}
      </button>)}
    </nav>
    <header className="rs-intro">
      <div className="rs-position">
        <p className="rs-eyebrow">{lessonPosition(index)} · {isCase ? "Fictional case" : sectionTitles[index]}</p>
        <p className="rs-small">{counts.reviewed} of {counts.total} answers checked</p>
      </div>
      <h1 tabIndex={-1}>{course.headings[index]}</h1>
      <p className="rs-objective">{course.objectives[index]}</p>
      <p className="rs-lecture">{course.intro[index]}</p>
      <p className="rs-prompt"><Icon name="arrow" size={18}/> {course.prompts[index]}</p>
    </header>
    <div data-module-reading aria-hidden="true"/>
    {section === "airways" && <>
      <Film art={art} activity={track.activity} update={update} autoplay={play} linkOnly={linkOnly}/>
      <Anatomy art={art} acinus={acinus} level={MODULE_TRACK} activity={track.activity} update={update}/>
    </>}
    {section === "ventilation" && <Breathing art={art} level={MODULE_TRACK} activity={track.activity} update={update}/>}
    {section === "exchange" && <Exchange art={art} level={MODULE_TRACK} activity={track.activity} update={update}/>}
    <Practice acinus={acinus} questions={questions[section]} isCase={isCase} debrief={course.debrief} track={track} answer={answer}/>
    {section === "airways" && <AirwayResources base={base}/>}
    <Reading index={index}/>
    <div className="rs-next">
      <button className="rs-link" onClick={() => go(sections[index-1] || null)}><Icon name="back"/> {index ? sectionTitles[index-1] : "Overview"}</button>
      <button className="rs-button" onClick={() => go(sections[index+1] || "review")}>{isCase ? "Review my practice" : "Next · " + sectionTitles[index+1]}<Icon/></button>
    </div>
  </article>;
}

export default function Journey({art, acinus, practice, relatedModules = [], base = "", library = "/learn/library", linkOnly = false}) {
  const dock = useArticleDockVisibility();
  const [data, setData] = useState(initial), [section,setSection] = useState(null);
  const [persistent,setPersistent] = useState(true), [play,setPlay] = useState(false);
  const [message,setMessage] = useState("");
  const root = useRef(null), model = useRef(data), durable = useRef(true);
  function commit(next) {
    model.current = next;
    setData(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      durable.current = true;
      setPersistent(true);
      return true;
    } catch {
      durable.current = false;
      setPersistent(false);
      return false;
    }
  }
  function show(next, id, options = {}) {
    if (sections.includes(id)) next = mutate(next, "progress", {section:id});
    if (options.play && id === "airways") next = changeActivity(next, {film:options.film || "tree"});
    commit(next);
    setSection(id);
    setPlay(!!options.play);
    setMessage("");
    if (options.push !== false) {
      const hash = id ? "#" + id : "";
      if (location.hash !== hash) history.pushState(null, "", hash || location.pathname + location.search);
    }
    if (options.focus === false) return;
    requestAnimationFrame(() => {
      if (!root.current) return;
      const target = options.focusCheck ? "#rs-practice" : options.play ? ".rs-cinema iframe, .rs-cinema button" : "h1";
      const node = root.current.querySelector(target);
      node?.focus({preventScroll:true});
      if (options.focusCheck || options.play) node?.scrollIntoView({block:"start",behavior:"instant"});
      else window.scrollTo({top:0,behavior:"instant"});
    });
  }
  useEffect(() => {
    function load(focus, storageEvent = false) {
      let prior = model.current;
      // Keep the current tab's answers on Back even if a quota error prevented a write.
      if (!focus && durable.current) {
        try { prior = readModuleProgress(localStorage.getItem(STORAGE_KEY), practice); }
        catch { durable.current = false; setPersistent(false); }
      }
      const lesson = parseModuleAnchor(location.hash);
      // Simply reopening the overview must leave existing browser records untouched.
      if (storageEvent || (!focus && !lesson)) {
        model.current = prior; setData(prior); return;
      }
      show(prior, lesson, {push:false, focus});
    }
    load(false);
    const back = () => load(true);
    const remote = event => {if (event.key === STORAGE_KEY || event.key === null) load(false, true);};
    window.addEventListener("popstate", back);
    window.addEventListener("storage", remote);
    return () => {
      window.removeEventListener("popstate", back);
      window.removeEventListener("storage", remote);
    };
  }, [practice]);
  const course = classes[MODULE_TRACK], questions = practice[MODULE_TRACK], track = data.tracks[MODULE_TRACK];
  const current = moduleProgressSummary(data);
  function go(id, options) {show(model.current, id, options);}
  function bookmark() {
    const saved = !model.current.saved;
    const wrote = commit(mutate(model.current, "save", {saved}));
    setMessage(saved ? (wrote ? "Saved to this browser." : "Kept for this visit only.") : "Bookmark removed.");
  }
  function repeat() {
    const next = {...data, tracks:{...data.tracks,[MODULE_TRACK]:{...track,practices:{}}}};
    show(next,sections[0]);
  }
  const answer = (question,choice,submitted) => commit(changeAnswer(model.current,question,choice,submitted));
  const update = patch => commit(changeActivity(model.current,patch));
  const Bookmark = data.saved ? SavedBookmarkIcon : BookmarkIcon;
  const bookmarkLabel = data.saved ? "Remove saved module" : "Save module for later";
  return <div className="respiratory" ref={root} data-module-page>
    <div className="rs-wrap">
      <div className="rs-tools">
        <a href={library} className="rs-library"><Icon name="back" size={18}/>Learning library</a>
        {!!section && <button className="rs-overview" onClick={()=>go(null)}>Overview</button>}
        <button className="rs-save" type="button" onClick={bookmark} aria-pressed={data.saved} aria-label={data.saved ? (persistent ? "Remove saved module" : "Kept for now · remove bookmark") : "Save module for later"}>
          <Icon name="bookmark" size={18}/>{data.saved ? (persistent ? "Saved" : "Kept for now") : "Save"}
        </button>
      </div>
      {!linkOnly && <aside className="personal-tools personal-tools--module-bookmark"
        data-reading-dock-visible={dock.active&&dock.visible} inert={!dock.active||!dock.visible}
        aria-hidden={!dock.active||!dock.visible} aria-label="Module bookmark">
        <button type="button" onClick={bookmark} aria-pressed={data.saved} aria-label={bookmarkLabel} title={bookmarkLabel}>
          <Bookmark aria-hidden="true"/>
        </button>
      </aside>}
      <div role="status" className="rs-sr">{message}</div>
      {!persistent && <p className="rs-warning" role="alert">Browser storage is unavailable. Your place and answers will last only for this visit.</p>}
      {!section ? <Overview {...{course,track,questions,art,go,linkOnly,relatedModules}} anchorState={current}/> :
        section === "review" ? <Review {...{track,questions,course,go,repeat}}/> :
          <Lesson key={section} {...{course,section,track,questions,art,acinus,base,go,play,update,answer,linkOnly}}/>}
      <aside className="rs-footnote" aria-label="Progress details">
        <span>NaS Institute · Respiratory module</span>
        <span>{persistent ? "On this browser only" : "This visit only"} · {lessonProgress(current.visited)}</span>
      </aside>
    </div>
  </div>;
}
