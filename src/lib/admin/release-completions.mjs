import {createHash} from 'node:crypto';
import {chicagoDay, validDay} from './work-checklist.mjs';
import {validWorkId} from './priority-backlog.mjs';

// Only the server route imports this list. No work titles, private IDs or account data in Git.
// Append reviewed, complete website deliverables with the release that ships them.
export const releases = [
  {
    assignment: 'e25ee12da72b11c3494ef32d245331f0bebbb6f4fb853c3bb74e07eae006fdec',
    path: '/learn/norvasc-5mg-96bf08a9a9d85722.png',
    sha256: '96bf08a9a9d85722dd3b9cb0bedc08c298e9d10368d3cf004d1de6457313717f'
  }
];

const digest = value => createHash('sha256').update(value).digest('hex');
export const assignmentKey = ({id, day, priority, title}) => digest(JSON.stringify([id, day, priority, title]));

export function validReleaseList(list) {
  const hash = /^[a-f0-9]{64}$/;
  return list.every(r => hash.test(r.assignment) && hash.test(r.sha256) &&
    /^\/(?:[a-zA-Z0-9_-]+\/)+[a-zA-Z0-9_-]+\.(?:png|webp|jpg|avif|svg|pdf)$/.test(r.path)) &&
    new Set(list.map(r => r.assignment)).size === list.length &&
    new Set(list.map(r => r.sha256)).size === list.length;
}

async function liveFile(receipt, get) {
  const response = await get('https://nasresearch.bio' + receipt.path, {
    cache: 'no-store', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(5000)
  });
  if (response.status !== 200 || !response.body) return false;
  let size = 0;
  const hash = createHash('sha256');
  for await (const chunk of response.body) {
    size += chunk.byteLength;
    if (size > 8 * 1024 * 1024) return false;
    hash.update(chunk);
  }
  return size > 0 && hash.digest('hex') === receipt.sha256;
}

// Called only by the existing authenticated production sync. Never read receipts from a request.
export async function reconcileReleases(client, owner, items, list = releases, get = fetch, now = Date.now()) {
  if (!validReleaseList(list)) throw new Error('Invalid release list');
  const byAssignment = new Map(list.map(r => [r.assignment, r]));
  const today = chicagoDay(now);
  for (const item of items) {
    if (item.completed_at !== null || !validWorkId(item.id) || !validDay(item.day) || item.day > today ||
        ![3, 7, 8, 9].includes(item.priority) || !['planned', 'working'].includes(item.status)) continue;
    const receipt = byAssignment.get(assignmentKey(item));
    if (!receipt) continue;
    if (!await liveFile(receipt, get)) throw new Error('Release file not verified');
    const {data, error} = await client.from('nas_owner_work_items')
      .update({completed_at: new Date(now).toISOString()})
      .eq('owner_id', owner).eq('id', item.id).eq('day', item.day)
      .eq('priority', item.priority).eq('title', item.title).eq('status', item.status)
      .is('completed_at', null).select('id,completed_at').maybeSingle();
    if (error || data?.id !== item.id || !data.completed_at) throw new Error('Completion not confirmed');
  }
}
