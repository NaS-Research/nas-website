import Image from 'next/image';
import Link from 'next/link';
import WorkspaceDiscovery from '@/components/member/WorkspaceDiscovery';
import {orderLearningEntries} from '@/lib/learningCatalogOrder.mjs';
import {createSearchIndex} from '@/lib/site-search/engine.mjs';

export default function LearningCatalog({entries}) {
  const modules = orderLearningEntries(entries);
  const index = createSearchIndex(modules.map(entry => ({
    ...entry, category: entry.subject, keywords: entry.topics,
  })));

  return (
    <section className="learning-library" aria-label="Public modules">
      <WorkspaceDiscovery index={index} queryParam="q" label="Search the Learning Library" placeholder="Search modules">
        {modules.length > 0 && (
          <ul className="learning-module-grid" aria-label="Published modules">
            {modules.map(({href, title, subject, description, detail, cover}) => (
              <li key={href}>
                <Link href={href} className="learning-module-link">
                  {cover && <span className="learning-module-cover" aria-hidden="true">
                    <Image src={cover.src} alt="" width={cover.width} height={cover.height} sizes="(max-width: 630px) 90vw, 400px" />
                  </span>}
                  <div className="learning-module-copy">
                    <span className="learning-module-subject">{subject}</span>
                    <h2>{title}</h2>
                    <p>{description}</p>
                    <span className="learning-module-detail">{detail}</span>
                  </div>
                  <span className="learning-module-arrow" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </WorkspaceDiscovery>
    </section>
  );
}
