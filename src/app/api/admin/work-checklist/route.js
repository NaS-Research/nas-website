import {reconcileReleases} from '@/lib/admin/release-completions.mjs';
import {randomUUID} from 'node:crypto';
import {NextResponse} from 'next/server';
import {adminSession} from '@/lib/auth/admin';
import {isTerminologyOwner} from '@/lib/ownerTerminology.mjs';
import {chicagoDay} from '@/lib/admin/work-checklist.mjs';
import {readAssignment, validWorkId, reelReceipt} from '@/lib/admin/priority-backlog.mjs';

export const dynamic = 'force-dynamic';

const fields = 'id,day,priority,title,detail,status,created_at,completed_at';
const reply = (body, status = 200) => NextResponse.json(body, {
  status,
  headers: {'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow'}
});

async function withOwner(action) {
  try {
    const session = await adminSession();
    if (!session.user) return reply({error: 'Sign in to continue.'}, 401);
    if (!session.isAdmin || !isTerminologyOwner(session.user)) {
      return reply({error: 'Administrator access required.'}, 403);
    }
    return await action(session);
  } catch {
    return reply({error: 'Work history is temporarily unavailable.'}, 503);
  }
}

function sameOriginJson(request) {
  const origin = request.headers.get('origin');
  // Netlify can supply an internal origin on request.url behind its proxy.
  const allowed = origin === 'https://nasresearch.bio' ||
    (process.env.NODE_ENV === 'development' &&
      /^http:\/\/(?:localhost|127[.]0[.]0[.]1):[0-9]+$/.test(origin ?? '') &&
      origin === new URL(request.url).origin);
  return allowed && request.headers.get('content-type')?.split(';')[0] === 'application/json';
}

async function readAssignments(client, owner, openOnly = false) {
  const items = [];
  const pageSize = 500;
  let cursor;
  for (;;) {
    let query = client.from('nas_owner_work_items').select(fields)
      .eq('owner_id', owner).order('id').limit(pageSize);
    if (openOnly) query = query.is('completed_at', null);
    if (cursor) query = query.gt('id', cursor);
    const {data, error} = await query;
    if (error) throw error;
    items.push(...data);
    if (data.length < pageSize) return items;
    cursor = data.at(-1).id;
  }
}

async function readSlots(client, owner) {
  const slots = [];
  const pageSize = 500;
  for (let offset = 0; ; offset += pageSize) {
    const {data, error} = await client.from('nas_owner_work_slots').select('day,priority')
      .eq('owner_id', owner).order('day').order('priority').range(offset, offset + pageSize - 1);
    if (error) throw error;
    slots.push(...data);
    if (data.length < pageSize) return slots;
  }
}

export function GET() {
  return withOwner(async ({client, user}) => {
    const [items, slots] = await Promise.all([
      readAssignments(client, user.id), readSlots(client, user.id)
    ]);
    return reply({items, slots});
  });
}

export function POST(request) {
  return withOwner(async ({client, user}) => {
    if (!sameOriginJson(request)) return reply({error: 'Invalid assignment request.'}, 400);
    const body = await request.json().catch(() => null);
    if (body?.action === 'sync-quota') {
      const {error} = await client.rpc('ensure_nas_owner_work_slots');
      if (error) return reply({error: 'Daily quota planning is temporarily unavailable.'}, 503);
      if (process.env.NAS_PRODUCTION_WORK_SYNC === 'true' && request.headers.get('origin') === 'https://nasresearch.bio') {
        await reconcileReleases(client, user.id, await readAssignments(client, user.id, true));
      }
      return reply({synced: true});
    }
    const values = readAssignment(body);
    if (!values) return reply({error: 'Enter a work date, category and title.'}, 400);
    if (values.day < chicagoDay(Date.now())) {
      const {data, error} = await client.from('nas_owner_work_slots').select('day')
        .eq('owner_id', user.id).eq('day', values.day).eq('priority', values.priority).maybeSingle();
      if (error) return reply({error: 'The daily quota could not be checked.'}, 503);
      if (!data) return reply({error: 'Choose an existing quota slot or a current work date.'}, 400);
    }
    const {data, error} = await client.from('nas_owner_work_items')
      .insert({...values, id: randomUUID(), owner_id: user.id}).select(fields).single();
    if (error?.code === '23505') {
      return reply({error: 'An unfinished assignment already has this title in this category.'}, 409);
    }
    if (error) return reply({error: 'The assignment could not be saved.'}, 503);
    return reply({item: data}, 201);
  });
}

export function PATCH(request) {
  return withOwner(async ({client, user}) => {
    if (!sameOriginJson(request)) return reply({error: 'Invalid completion request.'}, 400);
    const body = await request.json().catch(() => null);
    if (!validWorkId(body?.id)) return reply({error: 'Invalid assignment.'}, 400);
    const table = () => client.from('nas_owner_work_items');
    if (body.id.startsWith('instagram-reel-')) {
      const receipt = reelReceipt(body, chicagoDay(Date.now()));
      if (!receipt) return reply({error: 'Confirm review and publication with a direct Instagram Reel link.'}, 400);
      const slot = await client.from('nas_owner_work_slots').select('day')
        .eq('owner_id', user.id).eq('day', receipt.day).eq('priority', 2).maybeSingle();
      if (slot.error || !slot.data) return reply({error: 'Short video slot unavailable.'}, 409);
      // Existing RLS allows a planned insert, then a completion timestamp.
      // The dated key makes retries safe if either response was interrupted.
      const duplicate = await table().select('id').eq('owner_id', user.id).eq('priority', 2)
        .eq('title', receipt.title).limit(1).maybeSingle();
      if (duplicate.error) return reply({error: 'The Reel history could not be checked.'}, 503);
      if (duplicate.data && duplicate.data.id !== receipt.id) return reply({error: 'Reel already recorded on another day.'}, 409);
      if (!duplicate.data) {
        const insert = await table().insert({...receipt, owner_id: user.id});
        if (insert.error && insert.error.code !== '23505') return reply({error: 'Reel link could not be saved.'}, 503);
      }
      const stored = await table().select(fields).eq('owner_id', user.id).eq('id', receipt.id).maybeSingle();
      if (stored.error || !stored.data || stored.data.title !== receipt.title ||
          stored.data.day !== receipt.day || stored.data.priority !== 2) {
        return reply({error: 'The saved Reel differs. Refresh to review the original receipt.'}, 409);
      }
      if (stored.data.completed_at) return reply({item: stored.data});
    }
    const saved = await table().update({completed_at: new Date().toISOString()})
      .eq('owner_id', user.id).eq('id', body.id).is('completed_at', null).select(fields).maybeSingle();
    if (saved.error) return reply({error: 'Completion could not be saved.'}, 503);
    if (saved.data) return reply({item: saved.data});

    const existing = await table().select(fields).eq('owner_id', user.id).eq('id', body.id).maybeSingle();
    if (existing.error) return reply({error: 'Completion could not be checked.'}, 503);
    if (existing.data?.completed_at) return reply({item: existing.data});
    return reply({error: 'Assignment unavailable.'}, 404);
  });
}
