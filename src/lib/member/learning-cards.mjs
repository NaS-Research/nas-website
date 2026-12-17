import {canResumeLesson, resumePath} from './presentation.mjs';

// New modules provide square cover metadata. The two existing study guides
// can still appear in a saved list while their cover art is pending.
export function learningCard({title, description, cover}, {allowMissingCover = false} = {}) {
  if (!title?.trim() || !description?.trim()) {
    throw new Error('Learning cards require a title and a short description.');
  }
  if ((!cover && !allowMissingCover) || (cover && (!cover.src?.startsWith('/') || cover.src.startsWith('//') ||
      !Number.isInteger(cover.width) || cover.width <= 0 || cover.width !== cover.height))) {
    throw new Error('Learning cover art must be a local square image.');
  }
  return {title, description, cover: cover ?? null};
}

export function savedLearningCards(rows) {
  return rows
    .filter(({saved, item}) => saved && item.type === 'module')
    .map(row => ({
      title: row.item.title,
      ...row.item.card,
      href: canResumeLesson(row) ? resumePath(row) : row.path,
    }));
}

export function previewLearningModules(modules, bookmarks) {
  const savedPaths = new Set(bookmarks.map(({href}) => href.split(/[?#]/, 1)[0]));
  const available = modules.filter(({href}) => !savedPaths.has(href));
  if (available.length >= 2) return available.slice(0, 2);
  return [...available, ...modules.filter(({href}) => savedPaths.has(href))].slice(0, 2);
}
