import 'server-only';
import {adminSession} from '@/lib/auth/admin';
import {authClient} from '@/lib/auth/server';
import {authReady} from '@/lib/auth/config.mjs';
import {isTerminologyOwner,loadOwnerTerminology} from '@/lib/ownerTerminology.mjs';
import {queueAccess} from './publication.mjs';
import {libraryRelations} from './library.mjs';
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
  return {rows:libraryRelations(terms).queue(),verified:Boolean(data),...await libraryWork(terms)};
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
