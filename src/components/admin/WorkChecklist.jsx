'use client';

import {useEffect, useRef, useState} from 'react';
import {formatWorkTime} from '@/lib/admin/work-checklist.mjs';
import {mergeWorkItems, priorities, priorityBacklog, workStatuses} from '@/lib/admin/priority-backlog.mjs';
import styles from './work-checklist.module.css';

const endpoint = '/api/admin/work-checklist';
const dateLabel = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric'
});

function DayHeading({day, number, label}) {
  return <h3 className={styles.dateHeading}>
    Day {number} <time dateTime={day}>{dateLabel.format(new Date(day))}</time>
    {label && <span>{label}</span>}
  </h3>;
}

function Assignment({item, completed, pending, onComplete}) {
  return <li className={styles.item}>
    <span className={styles.priority} aria-label={'Priority ' + item.priority}>{item.priority}</span>
    <div className={styles.copy}>
      <span className={styles.category}>{priorities[item.priority - 1]}</span>
      <strong>{item.title}</strong>
      {item.detail && <p>{item.detail}</p>}
      {completed && <small>Completed <time dateTime={item.completed_at}>{formatWorkTime(item.completed_at)}</time></small>}
      {!completed && item.status !== 'planned' && <small>{workStatuses[item.status]}</small>}
    </div>
    {!completed && <button type="button" className={styles.complete} disabled={pending}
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
  const heading = useRef(null);
  const clock = now ?? initialNow;
  const view = priorityBacklog(items, clock);

  useEffect(() => {
    const controller = new AbortController();

    async function refresh() {
      try {
        const response = await fetch(endpoint, {cache: 'no-store', signal: controller.signal});
        if (response.status === 401 || response.status === 403) {
          if (!controller.signal.aborted) {
            setItems([]);
            setAccess('denied');
          }
          return;
        }
        if (!response.ok) throw new Error();
        const result = await response.json();
        if (!controller.signal.aborted) {
          setItems(current => mergeWorkItems(current, result.items));
          setAccess('ready');
        }
      } catch {
        if (!controller.signal.aborted) setAccess('unavailable');
      }
    }

    refresh();
    const timer = setInterval(refresh, 15000);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [view.today]);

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
        setAccess('denied');
        return;
      }
      if (!response.ok) {
        setProblem(result.error || 'The change could not be saved.');
        return;
      }
      setItems(current => mergeWorkItems(current, [result.item]));
      onSaved(result.item);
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

  function assign(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    return save('POST', {
      day: values.get('day'), priority: Number(values.get('priority')), title: values.get('title')
    }, 'new', saved => {
      form.reset();
      setShowHistory(false);
      heading.current?.focus();
      setMessage(saved.title + ' was added to the priority backlog.');
    });
  }

  const days = showHistory ? view.completed : view.active;
  const plannedDay = access === 'ready' && !showHistory && view.needsNextDayAssignments;
  const nextDayHelp = plannedDay && <section className={styles.day}>
    <DayHeading day={view.tomorrow} number={view.nextDayNumber} label="Plan · needs assignment"/>
    <ol className={styles.plan}>
      {priorities.map(label => <li key={label}>{label}</li>)}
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
      </div>}
    </header>
    <div role="status" className={styles.feedback}>{message}</div>
    {problem && <p role="alert" className={styles.error}>{problem}</p>}
    {access === 'loading' && <p className={styles.empty}>Checking saved work…</p>}
    {access === 'denied' && <p className={styles.empty}>Owner access is unavailable. <a href="/login">Sign in</a></p>}
    {access === 'unavailable' && <p className={styles.empty}>Saved work is temporarily unavailable.</p>}
    {nextDayHelp}
    {access !== 'denied' && days.map(group => <section key={group.day} className={styles.day}>
      <DayHeading {...group} label={!showHistory && group.day < view.today ? 'Overdue' :
        !showHistory && group.day > view.today ? 'Upcoming' : null}/>
      <ul className={styles.list} role="list">
        {group.items.map(item => <Assignment key={item.id} item={item} completed={showHistory}
          pending={pending === item.id} onComplete={markComplete}/>)}
      </ul>
    </section>)}
    {access === 'ready' && !days.length && !plannedDay &&
      <p className={styles.empty}>{showHistory ? 'No completed work yet.' : 'All assigned work is complete.'}</p>}
    {access === 'ready' && <details className={styles.add}>
      <summary>Add assignment</summary>
      <form onSubmit={assign} className={styles.form} key={view.today}>
        <label>Work date <input name="day" type="date" min={view.today}
          defaultValue={plannedDay ? view.tomorrow : view.today} required/></label>
        <label>Priority <select name="priority" defaultValue="1">
          {priorities.map((label, index) => <option key={label} value={index + 1}>{index + 1}. {label}</option>)}
        </select></label>
        <label className={styles.titleField}>Assignment <input name="title" maxLength={150} required/></label>
        <button type="submit" disabled={pending !== null}>{pending === 'new' ? 'Saving…' : 'Save assignment'}</button>
      </form>
    </details>}
  </section>;
}
