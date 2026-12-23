import {chicagoDay, validDay} from './work-checklist.mjs';

export const priorities = Object.freeze([
  'Main video', 'Short video', 'Learn', 'Community', 'Research',
  'BioBank', 'Drug Library cover', 'Condition', 'Clinical Sign', 'Medical Terminology'
]);
export const workStatuses = {planned: 'Planned', working: 'In progress', blocked: 'Blocked'};
export const validWorkId = id => typeof id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) && id.length <= 120;

const dayLength = 86_400_000;

export function nextWorkDay(day) {
  return new Date(Date.parse(day) + dayLength).toISOString().slice(0, 10);
}

export function readAssignment(input, minimumDay) {
  const {day, priority, title} = input ?? {};
  if (!validDay(day) || (minimumDay && day < minimumDay) || !Number.isInteger(priority) ||
      priority < 1 || priority > priorities.length || typeof title !== 'string' ||
      /[\u0000-\u001f]/.test(title)) return null;
  const name = title.trim().replace(/\s+/g, ' ');
  return name.length > 0 && name.length <= 150 ? {day, priority, title: name} : null;
}

// A status refresh can race a successful completion. Once a completion is
// recorded, an older read cannot restore that assignment to the active list.
export function mergeWorkItems(current, incoming) {
  const merged = new Map(current.map(item => [item.id, item]));
  for (const item of incoming) {
    if (!merged.get(item.id)?.completed_at || item.completed_at) merged.set(item.id, item);
  }
  return [...merged.values()];
}

function groupDays(items, firstDay) {
  const dates = new Map();
  const sorted = [...items].sort((a, b) => a.day.localeCompare(b.day) ||
    a.priority - b.priority || Number(Boolean(a.reel)) - Number(Boolean(b.reel)) || a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
  for (const item of sorted) {
    if (!dates.has(item.day)) {
      dates.set(item.day, {
        day: item.day,
        number: (Date.parse(item.day) - Date.parse(firstDay)) / dayLength + 1,
        items: []
      });
    }
    dates.get(item.day).items.push(item);
  }
  return [...dates.values()];
}

const slotKey = ({day, priority}) => day + ':' + priority;

// The tentative first release is not evidence. Only a completed, dated
// owner's publication receipt starts the three-calendar-day schedule.
const cadenceChange = '2026-12-23';
const earliestRelease = '2026-12-24';
const releaseTitle = /^Published computational research · https:\/\/nasresearch\.bio\/research\/[a-z0-9]+(?:-[a-z0-9]+)*\/?$/;

export function firstResearchRelease(items, today) {
  const receipts = items.filter(item => item.priority === 5 && item.completed_at &&
    validDay(item.day) && item.day >= earliestRelease && item.day <= today &&
    releaseTitle.test(item.title) && Number.isFinite(Date.parse(item.completed_at)) &&
    item.day <= chicagoDay(Date.parse(item.completed_at)));
  return receipts.map(item => item.day).sort()[0] ?? null;
}

export function researchDue(day, firstRelease) {
  if (day < cadenceChange) return true;
  return Boolean(firstRelease && day >= firstRelease &&
    (Date.parse(day) - Date.parse(firstRelease)) % (3 * dayLength) === 0);
}

function unassignedSlots(slots, assigned, today, tomorrow, due) {
  return slots.filter(slot => !assigned.has(slotKey(slot)) &&
    (slot.day <= today || (!due && slot.day === tomorrow))).map(slot => ({
    ...slot,
    id: 'quota:' + slotKey(slot),
    title: 'Needs assignment',
    status: 'planned',
    created_at: '',
    completed_at: null,
    quota: true
  }));
}

export function priorityBacklog(rows, clock, slots = []) {
  const today = chicagoDay(clock);
  const tomorrow = nextWorkDay(today);
  const items = mergeWorkItems([], rows);
  const firstDay = [...items, ...slots].reduce((first, item) => item.day < first ? item.day : first, today);
  const saved = items.map(item => isReel(item) ? withReelDetails(item) : item);
  const active = saved.filter(item => !item.completed_at);
  const completed = saved.filter(item => item.completed_at);
  const assigned = new Set(items.filter(item => !isReel(item)).map(slotKey));
  const registered = new Set(items.filter(isReel).map(item => item.day));
  const reelDays = [...new Set(slots.filter(slot => slot.priority === 2 &&
    slot.day >= reelStartDay && !registered.has(slot.day)).map(slot => slot.day))];
  const firstRelease = firstResearchRelease(items, today);
  // Quota storage retains the ten numbered slots. Only filter empty plans,
  // never assignments, prior receipts, or the other nine categories.
  const plannedSlots = slots.filter(slot => slot.priority !== 5 || researchDue(slot.day, firstRelease));
  const due = active.some(item => item.day <= today) || reelDays.some(day => day <= today) ||
    plannedSlots.some(slot => slot.day <= today && !assigned.has(slotKey(slot)));
  const placeholders = unassignedSlots(plannedSlots, assigned, today, tomorrow, due);
  const reels = reelDays.filter(day => day <= today || (!due && day === tomorrow) ||
    assigned.has(day + ':2')).map(day => ({
      day, priority: 2, id: reelId(day), reel: true, title: reelTitle,
      status: 'planned', created_at: '', completed_at: null
    }));
  const hasNextDay = items.some(item => item.day === tomorrow) || plannedSlots.some(slot => slot.day === tomorrow);
  const open = [...active, ...placeholders, ...reels];
  return {
    today,
    tomorrow,
    firstRelease,
    researchTomorrow: researchDue(tomorrow, firstRelease),
    nextDayNumber: (Date.parse(tomorrow) - Date.parse(firstDay)) / dayLength + 1,
    needsNextDayAssignments: !due && !hasNextDay,
    active: groupDays(open, firstDay),
    completed: groupDays(completed, firstDay),
    activeCount: open.length,
    completedCount: completed.length
  };
}

// Each saved Chicago Short slot owns one distribution step from the rollout
// date forward. The English Short and its distribution finish independently.
export const reelStartDay = '2026-12-23';
export const reelId = day => 'instagram-reel-' + day;
export const reelTitle = 'Instagram Reel distribution';
export const reelInstructions = 'Select and review an approved, high-quality English Short made for vertical viewing. Reuse the original export without a new render. Verify playback, caption and cover on @nas.institute.';
export function reelPermalink(value) {
  if (typeof value !== 'string') return null;
  const match = /^https:\/\/(?:www\.)?instagram\.com\/(?:nas\.institute\/)?reel\/([A-Za-z0-9_-]{5,40})\/?$/.exec(value.trim());
  return match ? 'https://www.instagram.com/nas.institute/reel/' + match[1] + '/' : null;
}

export function reelReceipt(input, today) {
  const {day, id, reviewed, published, link} = input ?? {};
  const url = reelPermalink(link);
  if (!validDay(day) || day < reelStartDay || day > today || id !== reelId(day) ||
      reviewed !== true || published !== true || !url) return null;
  return {id, day, priority: 2, title: url};
}

function isReel(item) {
  return item.priority === 2 && item.day >= reelStartDay && item.id === reelId(item.day);
}

function withReelDetails(item) {
  return {...item, reel: true, title: reelTitle, link: reelPermalink(item.title)};
}
