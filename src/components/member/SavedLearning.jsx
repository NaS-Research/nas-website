import Image from 'next/image';
import Link from 'next/link';
import {useLearningRows} from '@/components/learn/LearningSession';
import {savedLearningCards} from '@/lib/member/learning-cards.mjs';
import InstituteModulesPreview from './InstituteModulesPreview';
import useWorkspaceRail from './useWorkspaceRail';

const trackId = 'workspace-saved-learning-cards';
const cardsHeadingId = 'workspace-lesson-cards-heading';

function Chevron({direction}) {
  return <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d={direction < 0 ? 'M10 3 5 8l5 5' : 'm6 3 5 5-5 5'} />
  </svg>;
}

export default function SavedLearning({rows, learningModules}) {
  const [data]=useLearningRows();
  const accountCards=savedLearningCards(rows);
  const synced=(data?.rows || []).filter(row=>row.saved).flatMap(row=>{
    const item=learningModules.find(item=>item.href==='/learn/'+row.module);
    return item ? [{...item,href:row.href}] : [];
  });
  const saved=[...synced,...accountCards.filter(card=>!synced.some(row=>row.href.split(/[?#]/)[0]===card.href.split(/[?#]/)[0]))];
  const hasOverflow = saved.length > 3;
  const {track, position, move, onKeyDown, revealFocusedCard} = useWorkspaceRail(hasOverflow, saved.length);

  return (
    <div className="saved-learning" id="workspace-modules">
      {saved.length > 0 && <section className="saved-learning__bookmarks" aria-labelledby={cardsHeadingId}>
        <h2 id={cardsHeadingId} className="saved-learning__cards-heading">Bookmarked modules</h2>
        <ul className={hasOverflow ? 'saved-learning__cards saved-learning__cards--rail' : 'saved-learning__cards'}
          id={trackId} ref={hasOverflow ? track : undefined} aria-labelledby={cardsHeadingId}
          tabIndex={hasOverflow ? 0 : undefined} onKeyDown={hasOverflow ? onKeyDown : undefined}>
          {saved.map(({href, title, cover}) => (
            <li key={href}>
              <Link href={href} className="saved-learning__card" onFocus={hasOverflow ? revealFocusedCard : undefined}>
                {cover && <div className="saved-learning__cover" aria-hidden="true">
                  <Image src={cover.thumbnail ?? cover.src} unoptimized={Boolean(cover.thumbnail)} alt="" fill sizes="52px" />
                </div>}
                <span>
                  <strong>{title}</strong>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {hasOverflow && <div className="saved-learning__arrows">
          <button type="button" aria-label="Previous saved lesson" aria-controls={trackId}
            aria-disabled={!position.previous} onClick={() => move(-1)}><Chevron direction={-1}/></button>
          <button type="button" aria-label="Next saved lesson" aria-controls={trackId}
            aria-disabled={!position.next} onClick={() => move(1)}><Chevron direction={1}/></button>
        </div>}
      </section>}
      <section aria-labelledby="workspace-modules-heading">
        <InstituteModulesPreview modules={learningModules} bookmarks={saved}/>
      </section>
    </div>
  );
}
