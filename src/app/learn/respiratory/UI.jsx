import {lessonNumber, lessonPosition} from "./catalog.mjs";

export function LessonNumber({index, className, total}) {
  return <span className={className}>
    <span aria-hidden="true">{lessonNumber(index)}</span>
    <span className="rs-sr">{total ? 'Lesson ' + (index + 1) + ' of ' + total : lessonPosition(index)}. </span>
  </span>;
}

export function Icon({name = "arrow", size = 20}) {
  const paths = {
    arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
    back: <path d="M20 12H5m6-6-6 6 6 6"/>,
    open: <path d="M5 19 19 5M6 5h13v13"/>,
    bookmark: <path d="M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z"/>,
    play: <path fill="currentColor" d="M7 4v16l13-8z"/>,
    pause: <path strokeWidth="3.6" d="M8 5v14m8-14v14"/>,
    check: <path d="m4.5 12 5 5 10-11"/>,
    close: <path d="m5 5 14 14M5 19 19 5"/>,
    rotate: <path d="M3 11a9 9 0 1 1 3 8m-3-8 5-1m-5 1V6"/>,
    book: <path d="M3 4c4-1 7 0 9 2 2-2 5-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2zM12 6v15"/>,
  };
  return <svg data-icon={name} width={size} height={size} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75">{paths[name]}</svg>;
}
export function Away({href, children, className = "", showIcon = true}) {
  return <a className={"rs-away " + className} href={href} rel="noopener noreferrer" target="_blank">
    <span>{children}</span>{showIcon && <Icon name="open" size={15}/>}<span className="rs-sr"> (opens in a new tab)</span>
  </a>;
}
export function Switches({label, options, value, choose, className = ""}) {
  return <div role="group" aria-label={label} className={"rs-switches " + className}>
    {options.map(([id, title]) => <button type="button" key={id} aria-pressed={value === id} onClick={() => choose(id)}>{title}</button>)}
  </div>;
}
export function Tree({art, alt = "", priority = false}) {
  return <img className="rs-tree" src={art.tree}
    srcSet={art.tree !== art.detail ? art.tree + " 640w, " + art.detail + " 1440w" : undefined}
    sizes="(max-width: 720px) 86vw, (max-width: 1300px) 42vw, 580px"
    width="1440" height="1440" alt={alt} decoding="async" fetchPriority={priority ? "high" : "auto"}/>;
}
export function FigureLabel({number, children}) {
  return <p className="rs-eyebrow"><span className="rs-marker">{number}</span> {children}</p>;
}
