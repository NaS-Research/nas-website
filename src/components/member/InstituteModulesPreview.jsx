import Link from 'next/link';
import {LearningModuleCards} from '@/components/learn/LearningCatalog';
import {instituteSignInHref} from '@/lib/auth/institute-access.mjs';
import {previewLearningModules} from '@/lib/member/learning-cards.mjs';
import './workspace-saved-learning.css';

const libraryHref = '/learn/library';

export default function InstituteModulesPreview({modules, bookmarks = [], guestPreview = false}) {
  return (
    <>
      <header className="saved-learning__intro">
        <h2 id="workspace-modules-heading">Browse modules</h2>
        {guestPreview && <p>Sign in to open a module.</p>}
      </header>
      <LearningModuleCards modules={previewLearningModules(modules, bookmarks)} guestPreview={guestPreview}/>
      <div className="workspace-studio-entry saved-learning__library-link">
        <Link className="workspace-studio-entry__link" href={guestPreview ? instituteSignInHref(libraryHref) : libraryHref} prefetch={false}>
          Explore Learning Library <span aria-hidden="true">→</span>
        </Link>
      </div>
    </>
  );
}
