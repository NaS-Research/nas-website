import Image from 'next/image';
import Link from 'next/link';
import {PATH as respiratoryPath, cardDescription, entry as respiratoryEntry} from '@/app/learn/respiratory/catalog.mjs';
import {entry as albuterolEntry} from '@/app/learn/albuterol/catalog.mjs';
import {resumeHref as albuterolResumeHref} from '@/app/learn/albuterol/progress.mjs';
import useAlbuterolProgress from '@/app/learn/albuterol/useAlbuterolProgress';
import {entry as salivaEntry} from '@/app/learn/saliva/catalog.mjs';
import {resumeHref as salivaResumeHref} from '@/app/learn/saliva/progress.mjs';
import useSalivaProgress from '@/app/learn/saliva/useSalivaProgress';
import useRespiratoryProgress from '@/app/learn/respiratory/useRespiratoryProgress';
import {savedLearningCards} from '@/lib/member/learning-cards.mjs';
import LearningCatalog from '@/components/learn/LearningCatalog';
import useWorkspaceRail from './useWorkspaceRail';
import './workspace-saved-learning.css';

const trackId = 'workspace-saved-learning-cards';
const cardsHeadingId = 'workspace-lesson-cards-heading';

function Chevron({direction}) {
  return <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d={direction < 0 ? 'M10 3 5 8l5 5' : 'm6 3 5 5-5 5'} />
  </svg>;
}

export default function SavedLearning({rows, status, learningModules}) {
  const respiratory = useRespiratoryProgress();
  const albuterol = useAlbuterolProgress();
  const saliva = useSalivaProgress();
  const accountCards = savedLearningCards(rows);
  const localCard = respiratory?.saved && !accountCards.some(card => card.href.split('#')[0] === respiratoryPath)
    ? {...respiratoryEntry, href:respiratory.href, description:cardDescription, local:true}
    : null;
  const albuterolCard = albuterol?.saved && !accountCards.some(card => card.href.split('#')[0] === albuterolEntry.href)
    ? {...albuterolEntry, href: albuterolResumeHref(albuterol), local:true}
    : null;
  const salivaCard = saliva?.saved && !accountCards.some(card => card.href.split('#')[0] === salivaEntry.href)
    ? {...salivaEntry, href: salivaResumeHref(saliva), local:true}
    : null;
  const saved = [localCard, albuterolCard, salivaCard, ...accountCards].filter(Boolean);
  const hasOverflow = saved.length > 3;
  const {track, position, move, onKeyDown, revealFocusedCard} = useWorkspaceRail(hasOverflow, saved.length);

  return (
    <section className="saved-learning" id="workspace-modules" aria-labelledby="workspace-modules-heading">
      <header className="saved-learning__intro">
        <div>
          <h2 id="workspace-modules-heading">Browse modules</h2>
          <p>Explore available modules by topic, or pick up a module you’ve bookmarked.</p>
        </div>
        <div className="saved-learning__actions">
          <Link href="/learn/library">
            Browse the Learning Library <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </header>
      <LearningCatalog entries={learningModules} />
      <div className="saved-learning__bookmarks">
        <h3 id={cardsHeadingId} className="saved-learning__cards-heading">Bookmarked modules</h3>
        {saved.length > 0 ? (
          <ul className={hasOverflow ? 'saved-learning__cards saved-learning__cards--rail' : 'saved-learning__cards'}
            id={trackId} ref={hasOverflow ? track : undefined} aria-labelledby={cardsHeadingId}
            tabIndex={hasOverflow ? 0 : undefined} onKeyDown={hasOverflow ? onKeyDown : undefined}>
            {saved.map(({href, title, description, cover, local}) => (
              <li key={href}>
                <Link href={href} className={cover ? 'saved-learning__card' : 'saved-learning__card saved-learning__card--text'} onFocus={hasOverflow ? revealFocusedCard : undefined}>
                  {cover && <div className="saved-learning__cover" aria-hidden="true">
                    <Image src={cover.src} alt="" fill sizes="(max-width: 660px) 90vw, (max-width: 900px) 44vw, 30vw" />
                  </div>}
                  <h4>{title}</h4>
                  {description && <p>{description}</p>}
                  {local && <span className="saved-learning__local">Saved on this browser</span>}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="saved-learning__empty" role="status">
            {status === 'loading' ? 'Loading bookmarks…' : status === 'error' || status === 'guest'
              ? 'Your account bookmarks are unavailable.'
              : 'Bookmark a module to find it here.'}
          </p>
        )}
        {hasOverflow && <div className="saved-learning__arrows">
          <button type="button" aria-label="Previous saved lesson" aria-controls={trackId}
            aria-disabled={!position.previous} onClick={() => move(-1)}><Chevron direction={-1}/></button>
          <button type="button" aria-label="Next saved lesson" aria-controls={trackId}
            aria-disabled={!position.next} onClick={() => move(1)}><Chevron direction={1}/></button>
        </div>}
      </div>
    </section>
  );
}
