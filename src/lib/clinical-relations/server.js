import 'server-only';
import {adminSession} from '@/lib/auth/admin';
import {authClient} from '@/lib/auth/server';
import {authReady} from '@/lib/auth/config.mjs';
import {isTerminologyOwner,loadOwnerTerminology} from '@/lib/ownerTerminology.mjs';
import {queueAccess} from './publication.mjs';
import {libraryRelations} from './library.mjs';
import {ownerAuditReferences} from './owner-audit-references.mjs';
export {libraryRelations,lessonWords,exampleKind,signTarget} from './library.mjs';

export const mayViewQueue = session => queueAccess(session,isTerminologyOwner);

export async function queueSession() {
  try {
    const session=await adminSession();
    return mayViewQueue(session) ? session : null;
  } catch { return null; }
}

export async function readQueue() {
  const session = await queueSession();
  if (!session) return null;
  const data = await loadOwnerTerminology(async()=>session.client);
  const {libraryWork}=await import('../admin/library-work.mjs');
  const terms=data?.terms ?? null;
  // An offline dictionary does not prove any of its terms are missing.
  const actions={
    'Visual review':'Review the revised comparison and approve the visual before publishing.',
    Missing:'Create the referenced entry or correct the reference.',
    Draft:'Finish the draft and review it for publication.',
    Placeholder:'Complete the placeholder and review it for publication.',
    Ambiguous:'Resolve the identity of the referenced entry.',
    Unpublished:'Review the unpublished entry and its references.',
  };
  const rows=libraryRelations(terms).queue()
    .filter(row=>row.status!=='Check dictionary')
    .map(row=>({...row,detail:actions[row.status]}));
  const current=await libraryWork(terms);
  rows.push(...ownerAuditReferences(terms,[...rows,...current.updates]));
  return {rows,verified:Boolean(data),...current};
}

// Only offer the reverse path to a Learn module if this request is signed in.
// Don't make an otherwise public page depend on a working auth backend.
export async function canFollowModule() {
  if (!authReady()) return false;
  try {
    const client=await authClient();
    const {data,error}=await client.auth.getUser();
    return !error && Boolean(data?.user?.id) && data.user.is_anonymous === false;
  } catch { return false; }
}
