"use client";

import {useEffect, useRef, useState} from "react";
import Link from "next/link";
import {BookmarkIcon} from "@heroicons/react/24/outline";
import {BookmarkIcon as SavedBookmarkIcon} from "@heroicons/react/24/solid";
import ArticleAudioPlayer from "@/components/research/anatomy-release-preview/ArticleAudioPlayer";
import {useArticleDockVisibility} from "@/components/research/ArticleDockVisibility";
import {Practice, Review} from "../respiratory/Practice";
import {Away, Icon, LessonNumber} from "../respiratory/UI";
import {PATH, STORAGE_KEY, entry, sections} from "./catalog.mjs";
import {airwayStates, course, film, lessons, sources, teaching} from "./course.mjs";
import {AirwayRoute, CaseTimeline, SignalingPathway} from "./Activities";
import {emptyProgress, ensureQuizzes, masteryPercent, masteryResult, quizQuestions, readProgress, readSection, recordAnswer, restartQuiz} from "./progress.mjs";

const lessonTitles = lessons.map(lesson => lesson.tab);
const lessonNarration = {
  "airway-narrowing": "/learn/albuterol/narration/01-airway-narrowing-175cf868a146.mp3",
  "receptor-signaling": "/learn/albuterol/narration/02-receptor-signaling-163d825adb60.mp3",
  "applied-case": "/learn/albuterol/narration/03-applied-case-e02778016eb0.mp3",
};

function TeachingSections({blocks}) {
  return <div className="albuterol-teaching">
    {blocks.map(([heading, paragraphs, explanation]) => <section className="albuterol-teaching-block" key={heading}>
      <h2>{heading}</h2>
      {paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      {explanation && <details className="rs-details">
        <summary>Check your explanation</summary>
        <div><p>{explanation}</p></div>
      </details>}
    </section>)}
  </div>;
}

function AirwayCutaway({state}) {
  return <div className="albuterol-airway-section" data-airway-state={state} aria-hidden="true">
    <span className="albuterol-airway-opening"/>
  </div>;
}

function AirwayComparison() {
  const [current, setCurrent] = useState(1);
  const selected = airwayStates[current];
  return <section className="rs-feature" aria-labelledby="albuterol-airway-title">
    <h2 id="albuterol-airway-title">Explore a cross-section.</h2>
    <p>Choose a change and compare the opening with a resting airway. Then compare a flare with the same airway after albuterol.</p>
    <div className="albuterol-airway-controls" role="group" aria-label="Airway changes">
      {airwayStates.map(({id, label}, index) => <button key={id} type="button" aria-pressed={index === current} onClick={() => setCurrent(index)}>
        {label}
      </button>)}
    </div>
    <figure>
      <div className="albuterol-airway">
        <div><AirwayCutaway state="open"/><h3>Resting airway</h3></div>
        <div><AirwayCutaway state={selected.id}/><h3>{selected.label}</h3></div>
      </div>
      <figcaption className="albuterol-airway-caption">
        <p role="status">{selected.description}</p>
        <p className="rs-small">Cross-section through one airway. The dark opening is the lumen. The outer band represents muscle, the pink ring is the lining, and the gold patch represents mucus.</p>
      </figcaption>
    </figure>
  </section>;
}

function Overview({progress, go}) {
  return <>
    <section className="rs-hero">
      <div className="rs-hero-body">
        <p className="rs-eyebrow">Respiratory pharmacology · 15–20 min</p>
        <h1 tabIndex={-1}>{entry.title}</h1>
        <p className="rs-lead">Maya stops halfway up the stairs, wheezing. After using her inhaler, breathing feels easier. Follow her breath and the medicine to see what changed.</p>
        <div className="rs-actions"><button className="rs-button" onClick={() => go(progress.last || sections[0])}>
          {progress.last ? "Continue learning" : "Start learning"} <Icon/>
        </button>
          <Away href={"https://www.youtube.com/watch?v=" + film.id}>Watch the companion video</Away>
        </div>
      </div>
      <figure className="rs-hero-figure">
        <img src={entry.cover.src} width={entry.cover.width} height={entry.cover.height}
          alt="A blue metered-dose inhaler with a metal canister" fetchPriority="high"/>
      </figure>
    </section>
    <section className="rs-path" data-module-reading aria-labelledby="albuterol-lessons">
      <h2 id="albuterol-lessons">What you’ll learn</h2>
      <div className="rs-outcomes">{lessons.map((lesson, index) => {
        const id = sections[index];
        return <button key={id} onClick={() => go(id)}>
          <LessonNumber index={index} total={sections.length} className="rs-section-no"/>
          <span><strong>{lesson.tab}</strong><small>{lesson.objective}</small></span>
          <span className="rs-detail">{progress.visited.includes(id) ? "Visited" : "Open lesson"}</span><Icon/>
        </button>;
      })}</div>
      {progress.visited.length > 0 && <button className="rs-link" onClick={() => go("review")}>Review my practice <Icon/></button>}
    </section>
  </>;
}

function AlbuterolFilm() {
  const [playing, setPlaying] = useState(false);
  const player = useRef(null);
  const play = useRef(null);
  const watchUrl = "https://www.youtube.com/watch?v=" + film.id;

  function togglePlayer() {
    setPlaying(!playing);
    requestAnimationFrame(() => (playing ? play : player).current?.focus());
  }

  return <section className="rs-film" aria-labelledby="albuterol-film-title">
    <div className="rs-cinema">
      {playing ? <iframe ref={player} title={film.title}
        src={"https://www.youtube-nocookie.com/embed/" + film.id + "?autoplay=1&playsinline=1&rel=0"}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"/> :
        <button type="button" ref={play} onClick={togglePlayer} aria-label={"Play " + film.title}>
          <img className="rs-cinema-lungs" src={entry.cover.src} alt="" loading="lazy"
            width={entry.cover.width} height={entry.cover.height}/>
          <span className="rs-film-play"><Icon name="play" size={29}/></span>
        </button>}
    </div>
    <div className="rs-film-info">
      <h2 id="albuterol-film-title">{film.title}</h2>
      <p>Watch what happens to the airway muscle, swollen lining, and mucus after a puff of albuterol.</p>
      <div className="rs-inline">
        <Away href={watchUrl}>Open on YouTube</Away>
        {playing && <button type="button" className="rs-link" onClick={togglePlayer}>Close player</button>}
      </div>
    </div>
    <details className="rs-details rs-transcript">
      <summary><Icon name="book"/>Read the transcript</summary>
      <div>{film.transcript.map(text => <p key={text}>{text}</p>)}</div>
    </details>
  </section>;
}

function Lesson({id, images, models, progress, go, answer, set, retake}) {
  const index = sections.indexOf(id);
  const lesson = lessons[index];
  const isCase = index === lessons.length - 1;
  const checked = set.filter(question => progress.practices[question.id]?.submitted);
  const correct = checked.filter(question => progress.practices[question.id].answers[question.id] === question.answer).length;
  const finished = set.length > 0 && checked.length === set.length;

  return <article className="rs-lesson" id={id}>
    <nav className="rs-steps" aria-label="Lessons">{lessons.map(({tab}, lessonIndex) => {
      const section = sections[lessonIndex];
      return <button type="button" key={section} aria-current={section === id ? "step" : undefined} onClick={() => go(section)}>
        <LessonNumber index={lessonIndex} total={sections.length}/>{tab}
      </button>;
    })}</nav>
    <header className="rs-intro">
      <p className="rs-eyebrow">Lesson {index + 1} of {lessons.length} · {lesson.tab}</p>
      <h1 tabIndex={-1}>{lesson.title}</h1>
      <p className="rs-objective">{lesson.objective}</p>
      <p className="rs-lecture">{lesson.intro}</p>
      <p className="rs-prompt">{lesson.prompt}</p>
      <ArticleAudioPlayer src={lessonNarration[id]} title={lesson.title} cover={entry.cover.src} contentType="lesson"/>
    </header>
    <div data-module-reading aria-hidden="true"/>
    <TeachingSections blocks={teaching[id].before}/>
    {index === 0 && <>
      <AirwayRoute models={models} images={images}/>
      <AirwayComparison/>
    </>}
    {index === 1 && <SignalingPathway model={models.receptor} poster={images.receptor}/>}
    {isCase && <CaseTimeline model={models.lungs} poster={images.lungs}/>}
    <TeachingSections blocks={teaching[id].after}/>
    <Practice questions={set} track={progress} answer={answer} isCase={isCase} debrief={course.debrief} allowRetry={false}
      summary={<p className="rs-small">{set.length} questions · {masteryPercent}% across all three quizzes to master the module</p>}/>
    {finished && <div className="rs-inline albuterol-quiz-result">
      <p role="status">{correct} of {set.length} correct</p>
      <button type="button" className="rs-outline" onClick={() => retake(id)}>Retake quiz</button>
      <button type="button" className="rs-link" onClick={() => go("review")}>Module results <Icon size={16}/></button>
    </div>}
    {index === 0 && <AlbuterolFilm/>}
    <section aria-labelledby="albuterol-resources">
      <h2 id="albuterol-resources">Explore further</h2>
      <div className="albuterol-resources">
        <Link className="rs-link" href="/learn/pharmacy/drugs/albuterol">Albuterol profile</Link>
        <Link className="rs-link" href="/learn/anatomy?model=generic-capped-inhaler">Inhaler in 3D</Link>
        <Link className="rs-link" href="/learn/respiratory#airways">Respiratory module</Link>
      </div>
    </section>
    <details className="rs-details rs-sources"><summary>Sources and further reading</summary>
      <div><ul>{sources.map(([title, href]) => <li key={href}><Away href={href}>{title}</Away></li>)}</ul></div>
    </details>
    <div className="rs-next">
      <button className="rs-link" onClick={() => go(sections[index - 1] || null)}>
        <Icon name="back"/> {lessons[index - 1]?.tab || "Overview"}
      </button>
      <button className="rs-button" onClick={() => go(sections[index + 1] || "review")}>
        {isCase ? "Review my practice" : "Next · " + lessons[index + 1].tab} <Icon/>
      </button>
    </div>
  </article>;
}

export default function Journey({images, models}) {
  const [progress, setProgress] = useState(emptyProgress);
  const [section, setSection] = useState(null);
  const [message, setMessage] = useState("");
  const [persistent, setPersistent] = useState(true);
  const state = useRef(progress), root = useRef(null);
  const storageAvailable = useRef(true);
  const dock = useArticleDockVisibility();

  function commit(next) {
    state.current = next;
    setProgress(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      storageAvailable.current = true;
      setPersistent(true);
      return true;
    } catch {
      storageAvailable.current = false;
      setPersistent(false);
      return false;
    }
  }

  function open(id, {historyEntry = true, focus = true, focusCheck = false} = {}) {
    if (sections.includes(id)) {
      const current = ensureQuizzes(state.current);
      commit({...current, last: id, visited: [...new Set([...current.visited, id])]});
    } else if (id === "review") {
      commit(ensureQuizzes(state.current));
    }
    setSection(id);
    if (historyEntry) {
      const hash = id ? "#" + id : "";
      if (location.hash !== hash) history.pushState(null, "", PATH + location.search + hash);
    }
    if (focus) requestAnimationFrame(() => {
      const target = root.current?.querySelector(focusCheck ? "#rs-practice" : "h1");
      target?.focus({preventScroll: true});
      if (focusCheck) target?.scrollIntoView({block: "start", behavior: "instant"});
      else window.scrollTo(0, 0);
    });
  }

  useEffect(() => {
    function restore() {
      if (!storageAvailable.current) return;
      try {
        state.current = readProgress(localStorage.getItem(STORAGE_KEY));
        setProgress(state.current);
      } catch {
        storageAvailable.current = false;
        setPersistent(false);
      }
    }
    restore();
    open(readSection(location.hash), {historyEntry: false, focus: false});
    const navigate = () => open(readSection(location.hash), {historyEntry: false});
    const sync = event => { if (event.key === STORAGE_KEY || event.key === null) restore(); };
    window.addEventListener("popstate", navigate);
    window.addEventListener("hashchange", navigate);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("popstate", navigate);
      window.removeEventListener("hashchange", navigate);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function bookmark() {
    const saved = !state.current.saved;
    const stored = commit({...state.current, saved});
    setMessage(saved ? (stored ? "Saved to this browser." : "Kept for this visit.") : "Bookmark removed.");
  }

  function answer(question, choice, submitted = false) {
    const practices = {...state.current.practices};
    if (choice == null) delete practices[question.id];
    else practices[question.id] = recordAnswer(question, choice, submitted);
    const next = {...state.current, practices};
    if (submitted && masteryResult(next).passed) next.mastered = true;
    commit(next);
  }

  function retake(id) {
    commit(restartQuiz(state.current, id));
    open(id || sections[0], {focusCheck: true});
  }

  const sets = quizQuestions(progress);
  const results = section === "review" ? masteryResult(progress) : null;
  const needed = results ? Math.ceil(results.total * masteryPercent / 100) : 0;
  const Bookmark = progress.saved ? SavedBookmarkIcon : BookmarkIcon;
  const label = progress.saved ? "Remove saved module" : "Save module for later";
  const showDock = dock.active && dock.visible;

  return <div className="respiratory albuterol-module" ref={root} data-module-page>
    <div className="rs-wrap">
      <div className="rs-tools">
        <Link href="/learn/library" className="rs-library"><Icon name="back" size={18}/>Learning library</Link>
        {section && <button className="rs-overview" onClick={() => open(null)}>Overview</button>}
        <button type="button" className="rs-save" onClick={bookmark} aria-label={label} aria-pressed={progress.saved}>
          <Icon name="bookmark" size={18}/>{progress.saved ? (persistent ? "Saved" : "Kept for now") : "Save"}
        </button>
      </div>
      <aside className="personal-tools personal-tools--module-bookmark" aria-label="Module bookmark"
        data-reading-dock-visible={showDock} aria-hidden={!showDock} inert={!showDock}>
        <button type="button" onClick={bookmark} aria-pressed={progress.saved} aria-label={label} title={label}>
          <Bookmark aria-hidden="true"/>
        </button>
      </aside>
      <div className="rs-sr" role="status">{message}</div>
      {!persistent && <p className="rs-warning" role="alert">Browser storage is unavailable. Your progress is kept for this visit.</p>}
      {!section && <Overview progress={progress} go={open}/>}
      {results && <Review track={progress} questions={sets} course={course} go={open}
        lessonSections={sections} lessonTitles={lessonTitles} title="Albuterol in review." showLungsRecap={false}
        summary={<div className="rs-note albuterol-quiz-result" aria-label="Module mastery">
          <h2>{progress.mastered ? "Module mastered" : "Module mastery"}</h2>
          <p>{results.completed ?
            `${results.correct} of ${results.total} correct. This set requires ${needed} correct answers for mastery.` :
            `Complete all three quizzes and answer at least ${needed} of ${results.total} correctly to reach ${masteryPercent}%.`}</p>
          {results.completed && !progress.mastered && <p>Return to a lesson to retake its quiz and improve your score.</p>}
        </div>}
        restartLabel="Retake all three quizzes"
        restartDescription="Draw new questions for each lesson. Your bookmark, visited lessons, and earned mastery are kept."
        restartButton="Start new quizzes" repeat={() => retake()}/>}
      {sections.includes(section) && <Lesson key={section} id={section} images={images} models={models} progress={progress} go={open} answer={answer}
        set={sets[section]} retake={retake}/>}
      <aside className="rs-footnote" aria-label="Progress details">
        <span>NaS Institute · Albuterol module</span>
        <span>{persistent ? "On this browser only" : "This visit only"} · {progress.visited.length} of {lessons.length} lessons visited</span>
      </aside>
    </div>
  </div>;
}
