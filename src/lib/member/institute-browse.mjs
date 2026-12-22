import {normalize} from '../learning/summary.mjs';
import {publicRecord, safeSearchHref} from '../site-search/engine.mjs';

// The dynamic page shuffles the published catalog once. Only its two chosen
// cards cross this boundary. A bookmark alone says nothing about completion.
export function browsePair(shuffled, rows = []) {
  const progress = new Map(rows.map(row => ['/institute/' + row.module, row]));
  const seen = new Set(), unfinished = [], finished = [];
  for (const item of shuffled) {
    const {href} = item;
    if (item.type !== 'Module' || !publicRecord(item) || !safeSearchHref(href) ||
        !/^\/institute\/[a-z0-9-]+$/.test(href) || seen.has(href) ||
        item.scheduled || item.hidden || /scheduled|unpublished|archived|pending/i.test([item.status, item.publicationStatus, item.visibility].join(' '))) continue;
    seen.add(href);
    const row = progress.get(href);
    if (row?.hidden) continue;
    // Finishing all lesson checks and reaching 90% mastery are different milestones.
    const complete = row?.total > 0 && row.completed === row.total;
    (complete ? finished : unfinished).push(item);
  }
  return [...unfinished, ...finished].slice(0, 2);
}

export async function memberBrowsePair(shuffled, client, user) {
  if (!client || !user?.id || user.is_anonymous) return browsePair(shuffled);
  try {
    const {data, error} = await client.from('learning_progress')
      .select('module,snapshot,hidden').eq('user_id', user.id);
    if (error || !data) return browsePair(shuffled);
    const rows = data.map(({module, snapshot, hidden}) => {
      if (hidden) return {module, hidden};
      try {
        return normalize(module, snapshot)?.card ?? {module};
      } catch {
        return {module};
      }
    });
    return browsePair(shuffled, rows);
  } catch {
    // A temporary progress outage should leave the public catalog usable.
    return browsePair(shuffled);
  }
}
