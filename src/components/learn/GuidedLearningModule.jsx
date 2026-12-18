"use client";

import {useEffect, useRef, useState} from "react";
import Link from "next/link";
import Image from "next/image";
import ModuleCover from "./ModuleCover";
import {BookmarkIcon} from "@heroicons/react/24/outline";
import {BookmarkIcon as SavedBookmarkIcon} from "@heroicons/react/24/solid";
import ArticleAudioPlayer from "@/components/research/anatomy-release-preview/ArticleAudioPlayer";
import {useArticleDockVisibility} from "@/components/research/ArticleDockVisibility";
import {Practice, Review} from "@/app/learn/respiratory/Practice";
import {Away, Icon, LessonNumber} from "@/app/learn/respiratory/UI";
import {masteryPercent} from "@/lib/learning/module-progress.mjs";
import "./guided-module.css";

function TeachingSections({blocks}) {
  return <div className="guided-teaching">
    {blocks.map(([heading, paragraphs, explanation]) => <section className="guided-teaching-block" key={heading}>
      <h2>{heading}</h2>
      {paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      {explanation && <details className="rs-details">
        <summary>Check your explanation</summary>
        <div><p>{explanation}</p></div>
      </details>}
    </section>)}
  </div>;
}

function Overview({progress, go, module}) {
  const {entry, sections, lessons, film, intro, eyebrow, coverAlt} = module;
  return <>
    <section className="rs-hero">
      <div className="rs-hero-body">
        <p className="rs-eyebrow">{eyebrow}</p>
        <h1 tabIndex={-1}>{entry.title}</h1>
        <p className="rs-lead">{intro}</p>
        <div className="rs-actions"><button className="rs-button" onClick={() => go(progress.last || sections[0])}>
          {progress.last ? "Continue learning" : "Start learning"} <Icon/>
        </button>
          {film && <Away href={"https://www.youtube.com/watch?v=" + film.id}>Watch the companion video</Away>}
        </div>
      </div>
      <figure className="rs-hero-figure">
        {module.Cover ? <module.Cover/> : <Image src={entry.cover.src} width={entry.cover.width} height={entry.cover.height}
          alt={coverAlt} sizes="(max-width: 720px) 92vw, 560px" fetchPriority="high"/>}
      </figure>
    </section>
    <section className="rs-path" data-module-reading aria-labelledby="guided-module-lessons">
      <h2 id="guided-module-lessons">What you’ll learn</h2>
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

function CompanionFilm({film, cover, id}) {
  const [playing, setPlaying] = useState(false);
  const player = useRef(null);
  const play = useRef(null);
  const watchUrl = "https://www.youtube.com/watch?v=" + film.id;

  function togglePlayer() {
    setPlaying(!playing);
    requestAnimationFrame(() => (playing ? play : player).current?.focus());
  }

  return <section className="rs-film" aria-labelledby={id}>
    <div className="rs-cinema">
      {playing ? <iframe ref={player} title={film.title}
        src={"https://www.youtube-nocookie.com/embed/" + film.id + "?autoplay=1&playsinline=1&rel=0"}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"/> :
        <button type="button" ref={play} onClick={togglePlayer} aria-label={"Play " + film.title}>
          <ModuleCover className="rs-cinema-lungs" cover={cover} alt="" loading="lazy" sizes="(max-width: 720px) 90vw, 48vw"/>
          <span className="rs-film-play"><Icon name="play" size={29}/></span>
          {film.runtime && <span className="rs-runtime">{film.runtime}</span>}
        </button>}
    </div>
    <div className="rs-film-info">
      <h2 id={id}>{film.title}</h2>
      <p>{film.prompt}</p>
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

function Lesson({id, progress, go, answer, set, retake, module, renderActivity}) {
  const {sections, lessons, entry, teaching, narration, film, course, resources, sources} = module;
  const index = sections.indexOf(id);
  const lesson = lessons[index];
  const isCase = index === lessons.length - 1;
  const checked = set.filter(question => progress.practices[question.id]?.submitted);
  const correct = checked.filter(question => progress.practices[question.id].answers[question.id] === question.answer).length;
  const finished = set.length > 0 && checked.length === set.length;

  function pauseOtherAudio(event) {
    if (event.target.tagName !== "AUDIO") return;
    for (const audio of event.currentTarget.querySelectorAll("audio")) {
      if (audio !== event.target && !audio.paused) audio.pause();
    }
  }
  return <article className="rs-lesson" id={id} onPlayCapture={pauseOtherAudio}>
    {sections.length > 1 && <nav className="rs-steps" aria-label="Lessons" style={{"--guided-lesson-count": sections.length}}>{lessons.map(({tab}, lessonIndex) => {
      const section = sections[lessonIndex];
      return <button type="button" key={section} aria-current={section === id ? "step" : undefined} onClick={() => go(section)}>
        <LessonNumber index={lessonIndex} total={sections.length}/>{tab}
      </button>;
    })}</nav>}
    <header className="rs-intro">
      <p className="rs-eyebrow">Lesson {index + 1} of {lessons.length} · {lesson.tab}</p>
      <h1 tabIndex={-1}>{lesson.title}</h1>
      <p className="rs-objective">{lesson.objective}</p>
      <p className="rs-lecture">{lesson.intro}</p>
      <p className="rs-prompt">{lesson.prompt}</p>
      {narration?.[id] && <ArticleAudioPlayer src={narration[id]} title={lesson.title} cover={entry.cover.thumbnail ?? entry.cover.src} contentType="lesson"/>}
    </header>
    <div data-module-reading aria-hidden="true"/>
    <TeachingSections blocks={teaching[id].before}/>
    {renderActivity(id)}
    <TeachingSections blocks={teaching[id].after}/>
    <Practice questions={set} track={progress} answer={answer} isCase={isCase && lesson.caseStudy !== false} debrief={course.debrief} allowRetry={false}
      summary={<p className="rs-small">{set.length} questions · {masteryPercent}% {sections.length === 1 ? "on this quiz" : `across all ${sections.length} quizzes`} to master the module</p>}/>
    {finished && <div className="rs-inline guided-quiz-result">
      <p role="status">{correct} of {set.length} correct</p>
      <button type="button" className="rs-outline" onClick={() => retake(id)}>Retake quiz</button>
      <button type="button" className="rs-link" onClick={() => go("review")}>Module results <Icon size={16}/></button>
    </div>}
    {index === 0 && film && <CompanionFilm film={film} cover={film.cover ?? entry.cover} id="guided-module-film"/>}
    <section aria-labelledby="guided-resources">
      <h2 id="guided-resources">Explore further</h2>
      <div className="guided-resources">
        {resources.map(([label, href]) => <Link key={href} className="rs-link" href={href}>{label}</Link>)}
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

export default function GuidedLearningModule({module, progressApi, renderActivity, className = ""}) {
  const {entry, sections, lessons, course, storageKey, reviewTitle, footer} = module;
  const {emptyProgress, ensureQuizzes, masteryResult, quizQuestions, readProgress, readSection, recordAnswer, restartQuiz} = progressApi;
  const lessonTitles = lessons.map(lesson => lesson.tab);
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
      localStorage.setItem(storageKey, JSON.stringify(next));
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
      if (location.hash !== hash) history.pushState(null, "", entry.href + location.search + hash);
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
        state.current = readProgress(localStorage.getItem(storageKey));
        setProgress(state.current);
      } catch {
        storageAvailable.current = false;
        setPersistent(false);
      }
    }
    restore();
    open(readSection(location.hash), {historyEntry: false, focus: false});
    const navigate = () => open(readSection(location.hash), {historyEntry: false});
    const sync = event => { if (event.key === storageKey || event.key === null) restore(); };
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

  return <div className={`respiratory guided-learning-module ${className}`} ref={root} data-module-page>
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
      {!section && <Overview progress={progress} go={open} module={module}/>}
      {results && <Review track={progress} questions={sets} course={course} go={open}
        lessonSections={sections} lessonTitles={lessonTitles} title={reviewTitle} showLungsRecap={false}
        summary={<div className="rs-note guided-quiz-result" aria-label="Module mastery">
          <h2>{progress.mastered ? "Module mastered" : "Module mastery"}</h2>
          <p>{results.completed ?
            `${results.correct} of ${results.total} correct. This set requires ${needed} correct answers for mastery.` :
            `Complete ${sections.length === 1 ? "the quiz" : `all ${sections.length} quizzes`} and answer at least ${needed} of ${results.total} correctly to reach ${masteryPercent}%.`}</p>
          {results.completed && !progress.mastered && <p>Return to a lesson to retake its quiz and improve your score.</p>}
        </div>}
        restartLabel={sections.length === 1 ? "Retake quiz" : "Retake all quizzes"}
        restartDescription="Draw new questions for each lesson. Your bookmark, visited lessons, and earned mastery are kept."
        restartButton={sections.length === 1 ? "Start new quiz" : "Start new quizzes"} repeat={() => retake()}/>}
      {sections.includes(section) && <Lesson key={section} id={section} module={module} renderActivity={renderActivity} progress={progress} go={open} answer={answer}
        set={sets[section]} retake={retake}/>}
      <aside className="rs-footnote" aria-label="Progress details">
        <span>NaS Institute · {footer}</span>
        <span>{persistent ? "On this browser only" : "This visit only"} · {progress.visited.length} of {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"} visited</span>
      </aside>
    </div>
  </div>;
}
