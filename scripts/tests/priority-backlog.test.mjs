import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {mergeWorkItems, nextWorkDay, priorities, priorityBacklog, readAssignment, reelId, reelReceipt, firstResearchRelease, researchDue} from '../../src/lib/admin/priority-backlog.mjs';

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
  .replace('@/lib/admin/release-completions.mjs', new URL('../../src/lib/admin/release-completions.mjs', import.meta.url).href)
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

const slotsFor = day => priorities.map((_, index) => ({day, priority: index + 1}));

test('Dec. 23 omits non-due Research without renumbering other unfinished categories', () => {
  const rows = [
    item('pgx', dec22, 1), item('illinois', dec22, 5),
    item('heart-post', dec23, 4), item('heart-quiz', dec23, 4),
    item('norvasc', dec23, 7), item('cirrhosis', dec23, 8), item('ascites', dec23, 9),
    item('terminology', dec23, 10, '2026-12-23T15:16:35Z')
  ];
  const view = priorityBacklog(rows, Date.parse('2026-12-23T16:00:00Z'), [...slotsFor(dec23), ...slotsFor(dec24)]);
  assert.deepEqual(view.active.map(day => day.day), [dec22, dec23]);
  assert.deepEqual(view.active[0].items.map(i => i.id), ['pgx', 'illinois']);
  const today = view.active[1].items;
  assert.equal(today.length, 10);
  assert.deepEqual([...new Set(today.map(i => i.priority))], [1, 2, 3, 4, 6, 7, 8, 9]);
  assert.deepEqual(today.filter(i => i.quota).map(i => i.priority), [1, 2, 3, 6]);
  assert.equal(view.completed[0].items[0].id, 'terminology');
});

test('assigning a dated slot replaces its plan, while completing one sub-item leaves its sibling', () => {
  const post = item('post', dec23, 4, stamp);
  const quiz = item('quiz', dec23, 4);
  const due = [item('due-today', dec23, 1), post, quiz];
  const view = priorityBacklog(due, midnight, slotsFor(dec23));
  assert.deepEqual(view.active[0].items.filter(i => i.priority === 1).map(i => i.id), ['due-today']);
  assert.deepEqual(view.active[0].items.filter(i => i.priority === 4).map(i => i.id), ['quiz']);
  assert.equal(view.completed[0].items[0].id, 'post');
});

test('after today is complete, tomorrow’s persisted slots become the next queue', () => {
  const done = slotsFor(dec23).map(slot => item('done-' + slot.priority, dec23, slot.priority, stamp));
  done.push({...item(reelId(dec23), dec23, 2, stamp), title:'https://www.instagram.com/nas.institute/reel/Abcd_123/'});
  const view = priorityBacklog(
    [...done, item('next-article', dec24, 5)],
    midnight,
    [...slotsFor(dec23), ...slotsFor(dec24)]
  );
  assert.equal(view.active[0].day, dec24);
  assert.equal(view.active[0].items.length, 11);
  assert.equal(view.active[0].items.find(i => i.priority === 5).id, 'next-article');
  assert.equal(view.active[0].items.filter(i => i.quota).length, 9);

  const late = priorityBacklog([item('old', dec22, 5)], Date.parse('2026-12-25T06:00:00Z'),
    [...slotsFor(dec23), ...slotsFor(dec24), ...slotsFor('2026-12-25')]);
  assert.deepEqual(late.active.map(day => day.day), [dec22, dec23, dec24, '2026-12-25']);
  assert.equal(late.active[1].items.length, 10);
});

test('quota accrual is reached only with a same-origin owner write', async () => {
  let called = 0;
  globalThis.testWorkSession = {user: {id: 'owner'}, isAdmin: true, client: {
    rpc(fn) {
      called++;
      assert.equal(fn, 'ensure_nas_owner_work_slots');
      return {error: null};
    }
  }};
  assert.equal((await POST(request('POST', {action:'sync-quota'}, 'https://another.example'))).status, 400);
  const forwarded = new Request('https://internal-netlify.example/api/admin/work-checklist', {
    method: 'POST',
    headers: {origin, 'content-type': 'application/json'},
    body: JSON.stringify({action: 'sync-quota'})
  });
  const synced = await POST(forwarded);
  assert.equal(synced.status, 200);
  assert.deepEqual(await synced.json(), {synced: true});
  assert.equal(called, 1);
});

test('Instagram distribution belongs to priority two once per Chicago day, never to older work', () => {
  const slots = [...slotsFor(dec23), ...slotsFor(dec24)];
  const yesterday = item('old-short', dec22, 2, stamp);
  const short = item('short', dec23, 2);
  const view = priorityBacklog([yesterday, short], midnight, slots);
  const today = view.active[0].items.filter(row => row.priority === 2);
  assert.deepEqual(today.map(row => row.id), ['short', 'instagram-reel-2026-12-23']);
  assert.equal(view.completed[0].items.length, 1);
  assert.equal(view.active.length, 1);
  const finished = {...short, completed_at: stamp};
  const next = priorityBacklog([yesterday, finished], midnight, slots);
  assert.deepEqual(next.active[0].items.filter(row => row.priority === 2).map(row => row.id), [reelId(dec23)]);
  const receipt = {...item(reelId(dec23), dec23, 2, stamp), title:'https://www.instagram.com/nas.institute/reel/Abc_-123/'};
  const onlyReel = priorityBacklog([receipt,receipt], midnight, slots);
  assert.equal(onlyReel.completedCount, 1);
  assert.equal(onlyReel.completed[0].items[0].link,receipt.title);
  assert.equal(onlyReel.active[0].items.find(row => row.priority === 2).quota, true);
  const late = priorityBacklog([short,receipt], Date.parse('2026-12-24T06:00:00Z'), slots);
  assert.deepEqual(late.active.flatMap(day => day.items.filter(row => row.reel).map(row => row.day)),[dec24]);
  assert.equal(late.active[0].items.filter(row => row.priority === 2).length,1);
});

test('only a reviewed, confirmed, due publication accepts a canonical Instagram Reel URL', () => {
  const receipt = {day:dec23, id:reelId(dec23), link:'https://instagram.com/reel/Abc_-123', reviewed:true, published:true};
  assert.equal(reelReceipt(receipt, dec23).title, 'https://www.instagram.com/nas.institute/reel/Abc_-123/');
  for(const link of ['http://instagram.com/reel/Abc_-123/', 'https://instagram.com.evil.example/reel/Abc_-123/',
    'https://instagram.com/reel/Abc_-123/?token=secret', 'https://instagram.com/p/Abc_-123/', 'javascript:alert(1)']) {
    assert.equal(reelReceipt({...receipt, link}, dec23), null);
  }
  for(const fields of [{published:false}, {reviewed:false}, {id:'another'}, {day:dec22,id:reelId(dec22)}]) {
    assert.equal(reelReceipt({...receipt,...fields}, dec23), null);
  }
  assert.equal(reelReceipt(receipt, dec22), null);
});

test('a private Reel receipt survives retries without completing the YouTube assignment', async () => {
  const id = reelId(dec23), url = 'https://www.instagram.com/nas.institute/reel/ABC123xyz/';
  const payload = {id, day:dec23, reviewed:true, published:true, link:url};
  let row = null, writes = 0;
  function from(table) {
    const filters = {};
    let patch;
    return {
      select(){return this;}, limit(){return this;},
      eq(name,value){filters[name]=value;return this;},
      is(name,value){filters[name]=value;return this;},
      update(change){patch=change;return this;},
      insert(data) {
        assert.equal(table,'nas_owner_work_items');
        if(row) return {error:{code:'23505'}};
        assert.deepEqual(data, {id, day:dec23, priority:2, title:url, owner_id:'owner'});
        row={...data, completed_at:null};
        return {error:null};
      },
      maybeSingle() {
        assert.equal(filters.owner_id,'owner');
        if(table==='nas_owner_work_slots') {
          assert.equal(filters.day,dec23);
          assert.equal(filters.priority,2);
          return {data:{day:dec23}};
        }
        if (filters.title) return {data:row && row.title===filters.title ? row : null};
        assert.equal(filters.id,id);
        if(patch) {
          assert.equal(filters.completed_at,null);
          assert.deepEqual(Object.keys(patch),['completed_at']);
          writes++;
          row={...row,...patch};
        }
        return {data:row};
      }
    };
  }
  globalThis.testWorkSession={user:{id:'owner'},isAdmin:true,client:{from}};
  const originalClock=Date.now;
  Date.now=()=>Date.parse('2026-12-23T18:00:00Z');
  try {
    assert.equal((await PATCH(request('PATCH',{id}))).status,400);
    assert.equal((await PATCH(request('PATCH',{...payload,published:false}))).status,400);
    assert.equal(row,null);
    for(let i=0;i<2;i++){
      const result=await PATCH(request('PATCH',payload));
      assert.equal(result.status,200);
      assert.equal((await result.json()).item.title,url);
    }
    assert.equal(writes,1);
    assert.equal((await PATCH(request('PATCH',{...payload,link:url.replace('ABC','DEF')}))).status,409);
    assert.equal(row.title,url);
    row = {...row, id: reelId(dec24), day: dec24};
    assert.equal((await PATCH(request('PATCH',payload))).status,409);
    assert.equal(writes,1);
  } finally {Date.now=originalClock;}
});

test('only an approved publication receipt starts Research cadence, preserving all prior work', () => {
  const backlog = [item('prior-preview', dec22, 5), item('prior-audio', dec22, 5)];
  const slots = [...slotsFor(dec23), ...slotsFor(dec24)];
  const today = priorityBacklog(backlog, midnight, slots);
  assert.deepEqual(today.active[0].items.map(i => i.id), ['prior-audio', 'prior-preview']);
  assert.deepEqual(today.active[1].items.filter(i => i.quota).map(i => i.priority), [1,2,3,4,6,7,8,9,10]);
  assert.equal(today.completedCount, 0);
  assert.equal(today.firstRelease, null);
  assert.equal(firstResearchRelease([{...item('review',dec24,5,'2026-12-24T17:00:00Z'),title:'Preview approved'}],dec24),null);
  const publication = {...item('released',dec24,5,'2026-12-24T18:15:00Z'),
    title:'Published computational research · https://nasresearch.bio/research/example-data-note'};
  for (const fields of [{completed_at:null},{completed_at:'invalid'},{priority:4},{title:'Published computational research · https://other.example/research/paper'},
    {completed_at:'2026-12-24T05:59:59Z'}]) {
    assert.equal(firstResearchRelease([{...publication,...fields}],dec24),null);
  }
  assert.equal(firstResearchRelease([publication],dec23),null);
  const days = Array.from({length:9}, (_,i) => '2026-12-' + (23+i));
  const throughMonth = days.flatMap(slotsFor);
  const dates = rows => priorityBacklog(rows,Date.parse('2026-12-31T20:00:00Z'),throughMonth)
    .active.flatMap(g => g.items.filter(i => i.priority === 5 && i.quota).map(i => i.day));
  assert.deepEqual(dates(backlog), []);
  assert.deepEqual(dates([...backlog, publication]), ['2026-12-27','2026-12-30']);
  const delayed = {...publication, day:'2026-12-25', completed_at:'2026-12-25T18:00:00Z'};
  assert.deepEqual(dates([delayed]), ['2026-12-28','2026-12-31']);
  assert.equal(researchDue('2027-01-02',dec24),true);
  assert.equal(researchDue('2027-03-16','2027-03-13'),true);
  assert.equal(researchDue('2027-11-09','2027-11-06'),true);
});

test('a non-due Research slot cannot block the next day, and real Research assignments remain', () => {
  const done = slotsFor(dec23).filter(s => s.priority !== 5)
    .map(s => item('done-'+s.priority,dec23,s.priority,stamp));
  done.push({...item(reelId(dec23),dec23,2,stamp),title:'https://www.instagram.com/nas.institute/reel/Abcd_123/'});
  const slots = [...slotsFor(dec23), ...slotsFor(dec24)];
  const view = priorityBacklog(done,midnight,slots);
  assert.deepEqual(view.active.map(group => group.day), [dec24]);
  assert.equal(view.active[0].items.filter(i => i.priority === 5).length,0);
  assert.equal(view.completedCount,done.length);
  assert.equal(view.researchTomorrow,false);
  const saved = priorityBacklog([...done,item('existing',dec23,5)],midnight,slots);
  assert.deepEqual(saved.active[0].items.map(i => i.id),['existing']);
});

test('only production owner sync uses the server list, never client-supplied evidence', async () => {
  const prior = process.env.NAS_PRODUCTION_WORK_SYNC;
  const body = {action:'sync-quota', releases:[{assignment:'test',path:'/learn/forged.png'}]};
  let reads = 0;
  const client = {
    rpc: async () => ({error:null}),
    from(name) {
      assert.equal(name,'nas_owner_work_items');
      reads++;
      return {
        select(){return this;},
        eq(key,value){assert.equal(key,'owner_id');assert.equal(value,'owner');return this;},
        is(key,value){assert.equal(key,'completed_at');assert.equal(value,null);return this;},
        order(){return this;}, limit(){return this;},
        then(resolve){resolve({data:[item('unmatched',dec23,7)]});}
      };
    }
  };
  try {
    process.env.NAS_PRODUCTION_WORK_SYNC='true';
    for(const [user,isAdmin,status] of [[null,false,401],[{id:'admin'},true,403],[{id:'owner'},false,403]]) {
      globalThis.testWorkSession = {user,isAdmin,client};
      assert.equal((await POST(request('POST',body))).status,status);
    }
    globalThis.testWorkSession = {user:{id:'owner'},isAdmin:true,client};
    assert.equal((await POST(request('POST',body,'https://preview.example'))).status,400);
    process.env.NAS_PRODUCTION_WORK_SYNC='false';
    assert.equal((await POST(request('POST',body))).status,200);
    assert.equal(reads,0);
    process.env.NAS_PRODUCTION_WORK_SYNC='true';
    assert.equal((await POST(request('POST',body))).status,200);
    assert.equal(reads,1);
  } finally {
    if (prior===undefined) delete process.env.NAS_PRODUCTION_WORK_SYNC;
    else process.env.NAS_PRODUCTION_WORK_SYNC=prior;
  }
});
