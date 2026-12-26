import { createHash } from 'node:crypto';

// Immutable Supabase account ID fingerprint; never compare a display name, role,
// or user-editable metadata. This is a pin, not a credential.
const ownerFingerprint = 'a2f163f849bf02aabec78236198bf61b0c42737c4376e1d5edf52af045b075d9';

export function isTerminologyOwner(user) {
  return typeof user?.id === 'string' && user.is_anonymous === false &&
    Boolean(user.email_confirmed_at) &&
    createHash('sha256').update(user.id).digest('hex') === ownerFingerprint;
}

export async function loadOwnerTerminology(clientFactory) {
  try {
    const client = await clientFactory();
    // getUser asks the configured Auth server to validate the session.
    const { data, error } = await client.auth.getUser();
    if (error || !isTerminologyOwner(data?.user)) return null;
    // The existing user's session is used for this query. RLS also enforces ownership.
    const result = await client.from('institute_owner_terminology_preview').select('payload').eq('id',1).maybeSingle();
    const payload = result.data?.payload;
    if (result.error || !payload?.terms?.length || !payload?.practice?.length) return null;
    // Do not serialize audio URLs, provider details, or admin-only data.
    const terms = payload.terms.map(({id,term,system,pronunciation,definition,parts,tip,source,aliases,quiz,origin,spoken,verified,approved,needsReview,reviewStatus,status}) =>
      ({id,term,system,pronunciation,definition,parts,tip,source,aliases,quiz,origin,spoken,
        needsReview:verified===false || approved===false || needsReview===true ||
          [reviewStatus,status].some(value=>['draft','unverified','pending','needs_review','in_review'].includes(value))}));
    return {terms,practice:payload.practice,learningPairs:payload.learningPairs,wordPartsSource:payload.wordPartsSource};
  } catch {return null;}
}
