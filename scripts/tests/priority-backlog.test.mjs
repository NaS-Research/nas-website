import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {mergeWorkItems, nextWorkDay, priorities, priorityBacklog, readAssignment} from '../../src/lib/admin/priority-backlog.mjs';

const dec22 = '2026-12-22';
const dec23 = '2026-12-23';
const dec24 = '2026-12-24';
const beforeMidnight = Date.parse('2026-12-23T05:59:59Z');
const midnight = Date.parse('2026-12-23T06:00:00Z');
const stamp = '2026-12-22T23:14:00Z';
const item = (id, day, priority, completed_at = null, created_at = stamp) =>
  ({id, day, priority, title: id, status: 'planned', created_at, completed_at});

test('the oldest overdue date comes first with stable priorities within each date', () => {
  const result = priorityBacklog([
    item('norvasc', dec23, 7), item('drug-cover', dec22, 7),
    item('pgx-main', dec22, 1), item('cirrhosis', dec22, 1, null, '2026-12-22T23:15:00Z'),
    item('community', dec23, 4), item('next', dec24, 8)
  ], midnight);
  assert.deepEqual(result.active.map(group => [group.day, group.number, group.items.map(i => i.id)]), [
    [dec22, 1, ['pgx-main', 'cirrhosis', 'drug-cover']],
    [dec23, 2, ['community', 'norvasc']],
    [dec24, 3, ['next']]
  ]);
  assert.equal(result.needsNextDayAssignments, false);
  assert.equal(priorities.length, 10);
});

test('Chicago midnight appends assigned dates and leaves older unfinished work in place', () => {
  const rows = [item('prior', dec22, 1), item('tomorrow', dec23, 2)];
  const before = priorityBacklog(rows, beforeMidnight);
  const after = priorityBacklog(rows, midnight);
  assert.equal(before.today, dec22);
  assert.equal(before.tomorrow, dec23);
  assert.equal(after.today, dec23);
  assert.equal(after.tomorrow, dec24);
  assert.deepEqual(before.active, after.active);
});

test('completion immediately removes work from the active list and preserves its dated history', () => {
  const original = item('pgx', dec22, 1);
  const completed = {...original, completed_at: stamp};
  const after = mergeWorkItems([original], [completed]);
  assert.equal(after.length, 1);
  assert.deepEqual(mergeWorkItems(after, [original]), after);
  const view = priorityBacklog([...after, item('next', dec23, 7)], beforeMidnight);
  assert.equal(view.active[0].day, dec23);
  assert.equal(view.active[0].number, 2);
  assert.equal(view.completed[0].items[0].completed_at, stamp);
  assert.equal(view.needsNextDayAssignments, false);
});

test('completing one research assignment keeps its priority-five sibling outstanding on reload', () => {
  const original = [item('oncology', dec22, 5), item('illinois-listen', dec22, 5)];
  const after = mergeWorkItems(original, [{...original[0], completed_at: stamp}]);
  const reloaded = priorityBacklog(JSON.parse(JSON.stringify(after)), midnight);
  assert.deepEqual(reloaded.active[0].items.map(({id, day, priority}) => [id, day, priority]),
    [['illinois-listen', dec22, 5]]);
  assert.deepEqual(reloaded.completed[0].items.map(({id, day, priority}) => [id, day, priority]),
    [['oncology', dec22, 5]]);
});

test('an empty next day shows assignment prompts only after work through today is complete', () => {
  const allDone = [item('today', dec22, 1, stamp)];
  assert.equal(priorityBacklog([], beforeMidnight).needsNextDayAssignments, true);
  assert.equal(priorityBacklog(allDone, beforeMidnight).needsNextDayAssignments, true);
  assert.equal(priorityBacklog([...allDone, item('later', dec24, 2)], beforeMidnight).needsNextDayAssignments, true);
  assert.equal(priorityBacklog([item('today', dec22, 1)], beforeMidnight).needsNextDayAssignments, false);
  assert.equal(priorityBacklog([...allDone, item('already-done', dec23, 4, stamp)], beforeMidnight).needsNextDayAssignments, false);
  assert.equal(priorityBacklog(allDone, midnight).nextDayNumber, 3);
});

test('civil dates span DST and new years, and only valid categories can be assigned', () => {
  assert.equal(nextWorkDay('2026-12-31'), '2027-01-01');
  assert.equal(nextWorkDay('2026-03-08'), '2026-03-09');
  assert.equal(priorityBacklog([], Date.parse('2026-03-09T04:59:59Z')).today, '2026-03-08');
  assert.equal(priorityBacklog([], Date.parse('2026-03-09T05:00:00Z')).today, '2026-03-09');
  assert.deepEqual(readAssignment({day: dec24, priority: 3, title: '  Learn   review '}, dec23),
    {day: dec24, priority: 3, title: 'Learn review'});
  for (const value of [
    {day: dec22, priority: 3, title: 'old'},
    {day: dec23, priority: 0, title: 'wrong'},
    {day: dec23, priority: 11, title: 'wrong'},
    {day: '2026-02-30', priority: 1, title: 'wrong'},
    {day: dec23, priority: 1, title: ''},
    {day: dec23, priority: 1, title: 'X'.repeat(151)}
  ]) assert.equal(readAssignment(value, dec23), null);
});

const routeUrl = new URL('../../src/app/api/admin/work-checklist/route.js', import.meta.url);
const workUrl = new URL('../../src/lib/admin/work-checklist.mjs', import.meta.url);
const backlogUrl = new URL('../../src/lib/admin/priority-backlog.mjs', import.meta.url);
const route = readFileSync(routeUrl, 'utf8')
  .replace("import {NextResponse} from 'next/server';", 'const NextResponse = Response;')
  .replace("import {adminSession} from '@/lib/auth/admin';", 'const adminSession = async () => globalThis.testWorkSession;')
  .replace("import {isTerminologyOwner} from '@/lib/ownerTerminology.mjs';", 'const isTerminologyOwner = user => user.id === "owner";')
  .replace('@/lib/admin/work-checklist.mjs', workUrl.href)
  .replace('@/lib/admin/priority-backlog.mjs', backlogUrl.href);
const {GET, POST, PATCH} = await import('data:text/javascript;base64,' + Buffer.from(route).toString('base64'));
const origin = 'https://nasresearch.bio';
const request = (method, body, from = origin) => new Request(origin + '/api/admin/work-checklist', {
  method, headers: {origin: from, 'content-type': 'application/json'}, body: JSON.stringify(body)
});

test('guest, regular member and non-owner admin cannot query or mutate the backlog', async () => {
  for (const [user, isAdmin, status] of [[null, false, 401], [{id: 'member'}, false, 403], [{id: 'admin'}, true, 403]]) {
    globalThis.testWorkSession = {user, isAdmin, client: {from() {assert.fail('database accessed');}}};
    for (const response of await Promise.all([GET(), POST(request('POST', {})), PATCH(request('PATCH', {}))])) {
      assert.equal(response.status, status);
      assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
    }
  }
});

test('mutations reject a foreign Origin and invalid assignment IDs before touching storage', async () => {
  globalThis.testWorkSession = {user: {id: 'owner'}, isAdmin: true, client: {from() {assert.fail('database accessed');}}};
  assert.equal((await POST(request('POST', {}, 'https://another.example'))).status, 400);
  assert.equal((await PATCH(request('PATCH', {id: 'broken/id'}))).status, 400);
});

test('completing an assignment again reads the original completion', async () => {
  const saved = item('pgx', dec22, 1, stamp);
  let writes = 0;
  const update = {
    eq() {return this;}, is() {return this;}, select() {return this;},
    maybeSingle() {return {data: null};}
  };
  const read = {
    eq() {return this;}, select() {return this;}, maybeSingle() {return {data: saved};}
  };
  globalThis.testWorkSession = {user: {id: 'owner'}, isAdmin: true, client: {
    from(table) {
      assert.equal(table, 'nas_owner_work_items');
      return {update(fields) {writes++; assert.deepEqual(Object.keys(fields), ['completed_at']); return update;},
        select() {return read;}};
    }
  }};
  const response = await PATCH(request('PATCH', {id: 'pgx'}));
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).item, saved);
  assert.equal(writes, 1);
});
