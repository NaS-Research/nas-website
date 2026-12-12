import Image from 'next/image';
import Link from 'next/link';
import {savedLearningCards} from '@/lib/member/learning-cards.mjs';
import useWorkspaceRail from './useWorkspaceRail';
import './workspace-saved-learning.css';

const trackId = 'workspace-saved-learning-cards';

function Chevron({direction}) {
  return <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d={direction < 0 ? 'M10 3 5 8l5 5' : 'm6 3 5 5-5 5'} />
  </svg>;
}

export default function SavedLearning({rows, recommendations, savedHref}) {
  const saved = savedLearningCards(rows);
  const cards = saved.length ? saved : recommendations;
  const hasOverflow = saved.length > 3;
  const {track, position, move, onKeyDown, revealFocusedCard} = useWorkspaceRail(hasOverflow, cards.length);

  return (
    <section className="saved-learning" aria-labelledby="workspace-modules">
      <header className="saved-learning__intro">
        <h2 id="workspace-modules">{saved.length ? 'Saved learning' : 'Find your next lesson'}</h2>
        <p>{saved.length
          ? 'Return to the modules and study guides you’ve saved.'
          : 'Explore the Learning Library and save a lesson to come back to it.'}</p>
        <div className="saved-learning__actions">
          <Link href="/learn/library">
            Browse the Learning Library <span aria-hidden="true">↗</span>
          </Link>
          {hasOverflow && <Link href={savedHref}>View all <span aria-hidden="true">↗</span></Link>}
        </div>
      </header>
      {cards.length > 0 && (
        <ul className={hasOverflow ? 'saved-learning__cards saved-learning__cards--rail' : 'saved-learning__cards'}
          id={trackId} ref={hasOverflow ? track : undefined} aria-labelledby="workspace-modules"
          tabIndex={hasOverflow ? 0 : undefined} onKeyDown={hasOverflow ? onKeyDown : undefined}>
          {cards.map(({href, title, description, cover}) => (
            <li key={href}>
              <Link href={href} className="saved-learning__card" onFocus={hasOverflow ? revealFocusedCard : undefined}>
                <div className="saved-learning__cover" aria-hidden="true">
                  {cover && <Image src={cover.src} alt="" fill sizes="(max-width: 660px) 90vw, (max-width: 900px) 44vw, 30vw" />}
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {hasOverflow && <div className="saved-learning__arrows">
        <button type="button" aria-label="Previous saved lesson" aria-controls={trackId}
          aria-disabled={!position.previous} onClick={() => move(-1)}><Chevron direction={-1}/></button>
        <button type="button" aria-label="Next saved lesson" aria-controls={trackId}
          aria-disabled={!position.next} onClick={() => move(1)}><Chevron direction={1}/></button>
      </div>}
    </section>
  );
}
