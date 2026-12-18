import Image from 'next/image';
import Link from 'next/link';
import {PATH as respiratoryPath, cardDescription, entry as respiratoryEntry} from '@/app/learn/respiratory/catalog.mjs';
import {entry as albuterolEntry} from '@/app/learn/albuterol/catalog.mjs';
import {resumeHref as albuterolResumeHref} from '@/app/learn/albuterol/progress.mjs';
import useAlbuterolProgress from '@/app/learn/albuterol/useAlbuterolProgress';
import {entry as salivaEntry} from '@/app/learn/saliva/catalog.mjs';
import {entry as saturnEntry} from '@/app/learn/saturn-rings/catalog.mjs';
import {entry as lipidEntry} from '@/app/learn/lipoproteins/catalog.mjs';
import {resumeHref as salivaResumeHref} from '@/app/learn/saliva/progress.mjs';
import {resumeHref as saturnResumeHref} from '@/app/learn/saturn-rings/progress.mjs';
import {resumeHref as lipidResumeHref} from '@/app/learn/lipoproteins/progress.mjs';
import useSalivaProgress from '@/app/learn/saliva/useSalivaProgress';
import useSaturnProgress from '@/app/learn/saturn-rings/useSaturnProgress';
import {entry as reflexEntry,resumeHref as reflexResumeHref} from '@/app/learn/withdrawal-reflex/catalog.mjs';
import useReflexProgress from '@/app/learn/withdrawal-reflex/useReflexProgress';
import useLipidProgress from '@/app/learn/lipoproteins/useLipidProgress';
import useRespiratoryProgress from '@/app/learn/respiratory/useRespiratoryProgress';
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
  const respiratory = useRespiratoryProgress();
  const albuterol = useAlbuterolProgress();
  const saturn = useSaturnProgress();
  const reflex = useReflexProgress();
  const lipid = useLipidProgress();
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
  const saturnCard = saturn?.saved && !accountCards.some(card => card.href.split('#')[0] === saturnEntry.href)
    ? {...saturnEntry, href: saturnResumeHref(saturn), local:true}
    : null;
  const lipidCard = lipid?.saved && !accountCards.some(card => card.href.split('#')[0] === lipidEntry.href)
    ? {...lipidEntry, href: lipidResumeHref(lipid), local:true}
    : null;
  const reflexCard = reflex?.saved && !accountCards.some(card => card.href.split('#')[0] === reflexEntry.href)
    ? {...reflexEntry, href: reflexResumeHref(reflex), local:true}
    : null;
  const saved = [localCard, reflexCard, albuterolCard, salivaCard, saturnCard, lipidCard, ...accountCards].filter(Boolean);
  const hasOverflow = saved.length > 3;
  const {track, position, move, onKeyDown, revealFocusedCard} = useWorkspaceRail(hasOverflow, saved.length);

  return (
    <div className="saved-learning" id="workspace-modules">
      {saved.length > 0 && <section className="saved-learning__bookmarks" aria-labelledby={cardsHeadingId}>
        <h2 id={cardsHeadingId} className="saved-learning__cards-heading">Bookmarked modules</h2>
        <ul className={hasOverflow ? 'saved-learning__cards saved-learning__cards--rail' : 'saved-learning__cards'}
          id={trackId} ref={hasOverflow ? track : undefined} aria-labelledby={cardsHeadingId}
          tabIndex={hasOverflow ? 0 : undefined} onKeyDown={hasOverflow ? onKeyDown : undefined}>
          {saved.map(({href, title, cover, local}) => (
            <li key={href}>
              <Link href={href} className="saved-learning__card" onFocus={hasOverflow ? revealFocusedCard : undefined}>
                {cover && <div className="saved-learning__cover" aria-hidden="true">
                  <Image src={cover.thumbnail ?? cover.src} unoptimized={Boolean(cover.thumbnail)} alt="" fill sizes="52px" />
                </div>}
                <span>
                  <strong>{title}</strong>
                  {local && <span className="saved-learning__local">Saved on this browser</span>}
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
