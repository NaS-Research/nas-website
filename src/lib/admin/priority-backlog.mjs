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
    a.priority - b.priority || a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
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
  const active = items.filter(item => !item.completed_at);
  const completed = items.filter(item => item.completed_at);
  const assigned = new Set(items.map(slotKey));
  const due = active.some(item => item.day <= today) ||
    slots.some(slot => slot.day <= today && !assigned.has(slotKey(slot)));
  const placeholders = unassignedSlots(slots, assigned, today, tomorrow, due);
  const hasNextDay = items.some(item => item.day === tomorrow) || slots.some(slot => slot.day === tomorrow);
  const open = [...active, ...placeholders];
  return {
    today,
    tomorrow,
    nextDayNumber: (Date.parse(tomorrow) - Date.parse(firstDay)) / dayLength + 1,
    needsNextDayAssignments: !due && !hasNextDay,
    active: groupDays(open, firstDay),
    completed: groupDays(completed, firstDay),
    activeCount: open.length,
    completedCount: completed.length
  };
}
