'use client';

import { useRef, useState } from 'react';
import { discoverLearning, LEARNING_SUBJECTS } from '@/lib/member/learning-discovery.mjs';
import { resumePath } from '@/lib/member/presentation.mjs';
import { MAX_QUERY_LENGTH } from '@/lib/site-search/engine.mjs';

export default function WorkspaceDiscovery({ index, resume, Link }) {
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('');
  const input = useRef(null);
  const resultList = useRef(null);
  const searching = Boolean(query.trim() || subject);
  const visible = discoverLearning(index, query, subject, resume?.path);
  const section = resume?.progress?.lastSection;

  return (
    <section className="learner-discovery" aria-labelledby="learner-discovery-heading">
      <h2 id="learner-discovery-heading">Learn</h2>
      <div className="learner-discovery__body">
        <div className="learner-discovery__continue">
          {resume && (
            <Link className="learner-resume" href={resumePath(resume)}>
              <span className="learner-resume__caption">{resume.item.type === 'module' ? 'Resume lesson' : 'Continue exploring'}</span>
              <span className="learner-resume__title">
                <strong>{resume.item.title}</strong>
                {section && <span>{section.replaceAll('-', ' ')}</span>}
              </span>
              <span className="learner-arrow" aria-hidden="true">→</span>
            </Link>
          )}
          <Link className="learner-my-learning" href="/account?tab=in-progress#my-learning">
            My Learning <span aria-hidden="true">›</span>
          </Link>
        </div>
        <div className="learner-discovery__catalog">
          <form className="learner-search" role="search" aria-label="Find learning topics" onSubmit={event => {
            event.preventDefault();
            if (searching) resultList.current?.querySelector('a')?.focus();
          }}>
            <label htmlFor="learner-topic-search" className="sr-only">Search learning topics</label>
            <div className="learner-search__field">
              <span className="learner-search__icon" aria-hidden="true" />
              <input id="learner-topic-search" ref={input} type="search" value={query} maxLength={MAX_QUERY_LENGTH}
                placeholder="Search learning topics" onChange={event => setQuery(event.target.value)} />
              {query && <button type="button" onClick={() => { setQuery(''); input.current?.focus(); }}>Clear</button>}
            </div>
          </form>
          <div className="learner-subjects" role="group" aria-label="Browse by subject">
            {['', ...LEARNING_SUBJECTS].map(value => {
              const label = value || 'All subjects';
              const compactLabel = value === 'Anatomy & physiology' ? 'Anatomy' : value || 'All';
              return (
                <button type="button" key={value} onClick={() => setSubject(value)}
                  aria-pressed={subject === value} aria-label={label}>
                  <span className="learner-subject__full">{label}</span>
                  <span className="learner-subject__compact">{compactLabel}</span>
                </button>
              );
            })}
          </div>
          <p className={searching && !visible.length ? 'learner-results-status' : 'sr-only'} role="status">
            {searching ? visible.length ? `${visible.length} ${visible.length === 1 ? 'topic' : 'topics'}` :
              'No topics match. Try another term or subject.' : ''}
          </p>
          {visible.length > 0 && (
            <ul className="learner-topics" ref={resultList}>
              {visible.map(topic => (
                <li key={topic.href}>
                  <Link href={topic.href} className="learner-topic-card">
                    <span className="learner-topic-card__copy">
                      <strong>{topic.title}</strong>
                      <span>{topic.category}</span>
                    </span>
                    <span className="learner-arrow" aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
