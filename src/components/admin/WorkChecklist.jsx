'use client';

import {useEffect, useRef, useState} from 'react';
import {formatWorkTime} from '@/lib/admin/work-checklist.mjs';
import {mergeWorkItems, priorities, priorityBacklog, workStatuses, reelInstructions, reelStartDay} from '@/lib/admin/priority-backlog.mjs';
import styles from './work-checklist.module.css';

const endpoint = '/api/admin/work-checklist';
const dateLabel = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
});

function DayHeading({day, label}) {
  return <h3 className={styles.dateHeading}>
    <time dateTime={day}>{dateLabel.format(new Date(day))}</time>
    {label && <span>{label}</span>}
  </h3>;
}

function ReelStep({item, completed, pending, onVerify, today}) {
  return <li className={styles.item}>
    <span className={styles.priority} aria-label="Priority 2">2</span>
    <div className={styles.copy}>
      <span className={styles.category}>Short video · Instagram</span>
      <strong>{item.title}</strong>
      {completed ? <small>Verified <time dateTime={item.completed_at}>{formatWorkTime(item.completed_at)}</time></small> :
        <><small>{item.day > today ? 'Planned' : 'Awaiting publication verification'}</small>
          <p>{reelInstructions}</p></>}
      {item.link && <a href={item.link} target="_blank" rel="noopener noreferrer">View published Reel</a>}
      {!completed && item.day <= today && <details className={styles.reel}>
        <summary>Record verified publication</summary>
        <form onSubmit={event => {
          event.preventDefault();
          const values = new FormData(event.currentTarget);
          onVerify(item, {
            link: values.get('link'), reviewed: values.has('reviewed'), published: values.has('published')
          });
        }}>
          <label>Instagram Reel link
            <input type="url" name="link" required defaultValue={item.link || ''} readOnly={Boolean(item.link)}
              placeholder="https://www.instagram.com/reel/…/" />
          </label>
          <label><input type="checkbox" name="reviewed" required /> Reviewed the approved English vertical Short.</label>
          <label><input type="checkbox" name="published" required /> Verified playback, caption and cover on @nas.institute.</label>
          <button type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save verification'}</button>
        </form>
      </details>}
    </div>
  </li>;
}

function Assignment({item, completed, pending, onComplete, onAssign}) {
  return <li className={styles.item}>
    <span className={styles.priority} aria-label={'Priority ' + item.priority}>{item.priority}</span>
    <div className={styles.copy}>
      <span className={styles.category}>{priorities[item.priority - 1]}</span>
      <strong>{item.title}</strong>
      {item.detail && <p>{item.detail}</p>}
      {completed && <small>Completed <time dateTime={item.completed_at}>{formatWorkTime(item.completed_at)}</time></small>}
      {!completed && item.status !== 'planned' && <small>{workStatuses[item.status]}</small>}
    </div>
    {item.quota && <button type="button" className={styles.complete}
      aria-label={'Assign ' + priorities[item.priority - 1] + ' for ' + dateLabel.format(new Date(item.day))}
      onClick={() => onAssign(item)}>Assign</button>}
    {!completed && !item.quota && <button type="button" className={styles.complete} disabled={pending}
      aria-label={'Mark ' + item.title + ' complete'} onClick={() => onComplete(item)}>
      {pending ? 'Saving…' : 'Mark complete'}
    </button>}
  </li>;
}

export default function WorkChecklist({now, initialNow}) {
  const [items, setItems] = useState([]);
  const [access, setAccess] = useState('loading');
  const [showHistory, setShowHistory] = useState(false);
  const [pending, setPending] = useState(null);
  const [message, setMessage] = useState('');
  const [problem, setProblem] = useState('');
  const [slots, setSlots] = useState([]);
  const [target, setTarget] = useState(null);
  const [syncVersion, requestQuotaSync] = useState(0);
  const [quotaPending, setQuotaPending] = useState(false);
  const assignmentDetails = useRef(null);
  const titleField = useRef(null);
  useEffect(() => {
    if (target) titleField.current?.focus();
  }, [target]);
  const heading = useRef(null);
  const clock = now ?? initialNow;
  const view = priorityBacklog(items, clock, slots);

  useEffect(() => {
    const controller = new AbortController();
    let needsSync = true;
    let reading = false;

    async function refresh() {
      if (reading || document.hidden || controller.signal.aborted) return;
      reading = true;
      try {
        if (needsSync) {
          try {
            const sync = await fetch(endpoint, {
              method: 'POST',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify({action: 'sync-quota'}),
              signal: controller.signal
            });
            if (sync.ok) needsSync = false;
          } catch {
            if (controller.signal.aborted) return;
          }
        }
        const response = await fetch(endpoint, {cache: 'no-store', signal: controller.signal});
        if (response.status === 401 || response.status === 403) {
          if (!controller.signal.aborted) {
            setItems([]);
          setSlots([]);
            setAccess('denied');
          }
          return;
        }
        if (!response.ok) throw new Error();
        const result = await response.json();
        if (!controller.signal.aborted) {
          setItems(current => mergeWorkItems(current, result.items));
          setSlots(result.slots);
          setQuotaPending(needsSync);
          setAccess('ready');
        }
      } catch {
        if (!controller.signal.aborted) setAccess('unavailable');
      } finally {
        reading = false;
      }
    }

    refresh();
    // ActivityConsole unmounts the dashboard while hidden and remounts on return.
    const timer = setInterval(refresh, 180_000);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [view.today, syncVersion]);

  async function save(method, values, label, onSaved) {
    if (pending) return;
    setPending(label);
    setProblem('');
    setMessage('');
    try {
      const response = await fetch(endpoint, {
        method, headers: {'Content-Type': 'application/json'}, body: JSON.stringify(values)
      });
      const result = await response.json();
      if (response.status === 401 || response.status === 403) {
        setItems([]);
        setSlots([]);
        setAccess('denied');
        return;
      }
      if (!response.ok) {
        setProblem(result.error || 'The change could not be saved.');
        return;
      }
      setItems(current => mergeWorkItems(current, [result.item]));
      onSaved(result.item);
      requestQuotaSync(value => value + 1);
    } catch {
      setProblem('The change could not be confirmed. The list will refresh automatically.');
    } finally {
      setPending(null);
    }
  }

  function markComplete(item) {
    return save('PATCH', {id: item.id}, item.id, saved => {
      heading.current?.focus();
      setMessage(saved.title + ' moved to completed work.');
    });
  }

  function verifyReel(item, verification) {
    return save('PATCH', {id: item.id, day: item.day, ...verification}, item.id, () => {
      heading.current?.focus();
      setMessage('Instagram Reel saved in completed work.');
    });
  }

  function chooseSlot(slot) {
    if (assignmentDetails.current) assignmentDetails.current.open = true;
    setTarget(slot);
  }

  function assign(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    return save('POST', {
      day: target?.day ?? values.get('day'), priority: target?.priority ?? Number(values.get('priority')), title: values.get('title')
    }, 'new', saved => {
      form.reset();
      setTarget(null);
      setShowHistory(false);
      heading.current?.focus();
      setMessage(saved.title + ' was added to the priority backlog.');
    });
  }

  const days = showHistory ? view.completed : view.active;
  const plannedDay = access === 'ready' && !showHistory && view.needsNextDayAssignments;
  const nextDayHelp = plannedDay && <section className={styles.day}>
    <DayHeading day={view.tomorrow} label="Plan · needs assignment"/>
    <ol className={styles.plan}>
      {priorities.map((label, i) => i === 4 && !view.researchTomorrow ? null : <li key={label} value={i + 1}>{label}
          {i === 1 && view.tomorrow >= reelStartDay && <p>Instagram Reel distribution · {reelInstructions}</p>}
        </li>)}
    </ol>
  </section>;

  return <section aria-labelledby="work-checklist-heading" className={styles.panel}>
    <header className={styles.header}>
      <h2 ref={heading} id="work-checklist-heading" tabIndex={-1}>Daily Progress Dashboard</h2>
      {access !== 'denied' && <div className={styles.filters} role="group" aria-label="Filter work">
        <button type="button" aria-pressed={!showHistory} onClick={() => setShowHistory(false)}>
          Active{access === 'ready' ? ' (' + view.activeCount + ')' : ''}
        </button>
        <button type="button" aria-pressed={showHistory} onClick={() => setShowHistory(true)}>
          Completed{access === 'ready' ? ' (' + view.completedCount + ')' : ''}
        </button>
        <button type="button" disabled={pending !== null}
          onClick={() => requestQuotaSync(value => value + 1)}>Refresh</button>
      </div>}
    </header>
    <div role="status" className={styles.feedback}>{message}</div>
    {problem && <p role="alert" className={styles.error}>{problem}</p>}
    {access === 'loading' && <p className={styles.empty}>Checking saved work…</p>}
    {access === 'denied' && <p className={styles.empty}>Owner access is unavailable. <a href="/login">Sign in</a></p>}
    {access === 'unavailable' && <p className={styles.empty}>Saved work is temporarily unavailable.</p>}
    {access === 'ready' && quotaPending && <p className={styles.empty}>Showing saved work. Daily quota sync will retry.</p>}
    {access === 'ready' && !showHistory && !view.firstRelease && <p className={styles.empty}>
      Research · {view.today <= '2026-12-24' && 'Dec 24 at noon Chicago time is tentative. '}
      Owner review of the private preview and explicit publication approval are required.
      The three-day schedule starts on the actual release date.
    </p>}
    {nextDayHelp}
    {access !== 'denied' && days.map(group => <section key={group.day} className={styles.day}>
      <DayHeading {...group} label={!showHistory && group.day < view.today ? 'Overdue' :
        !showHistory && group.day > view.today
          ? (group.items.every(item => item.quota || item.reel) ? 'Plan · needs assignment' : 'Upcoming') : null}/>
      <ul className={styles.list} role="list">
        {group.items.map(item => item.reel ?
          <ReelStep key={item.id} item={item} today={view.today} completed={showHistory}
            pending={pending !== null} onVerify={verifyReel}/> :
          <Assignment key={item.id} item={item} completed={showHistory}
          pending={pending === item.id} onComplete={markComplete} onAssign={chooseSlot}/>)}
      </ul>
    </section>)}
    {access === 'ready' && !days.length && !plannedDay &&
      <p className={styles.empty}>{showHistory ? 'No completed work yet.' : 'All assigned work is complete.'}</p>}
    {access === 'ready' && <details ref={assignmentDetails} className={styles.add}>
      <summary>Add assignment</summary>
      {!view.firstRelease && <p className={styles.empty}>
        After verifying the approved release is live, use its Chicago date and priority 5.
        Enter “Published computational research · ” followed by the full public NaS article URL, then mark it complete.
      </p>}
      {target && <p className={styles.empty}>
        Assign {priorities[target.priority - 1]} for {dateLabel.format(new Date(target.day))}{' '}
        <button type="button" onClick={() => setTarget(null)}>Clear selection</button>
      </p>}
      <form onSubmit={assign} className={styles.form} key={target?.id ?? view.today}>
        <label>Work date <input name="day" type="date" min={target?.day ?? view.today}
          defaultValue={target?.day ?? (plannedDay ? view.tomorrow : view.today)} readOnly={Boolean(target)} required/></label>
        <label>Priority <select name="priority" defaultValue={target?.priority ?? 1} disabled={Boolean(target)}>
          {priorities.map((label, index) => <option key={label} value={index + 1}>{index + 1}. {label}</option>)}
        </select></label>
        <label className={styles.titleField}>Assignment <input ref={titleField} name="title" maxLength={150} required/></label>
        <button type="submit" disabled={pending !== null}>{pending === 'new' ? 'Saving…' : 'Save assignment'}</button>
      </form>
    </details>}
  </section>;
}
