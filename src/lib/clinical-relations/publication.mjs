// The existing catalogs are release lists: legacy rows have no status.
// A status, when present, must explicitly agree with public availability.
export function released(record) {
  if (!record || record.private || record.draft || record.archived || record.unlisted ||
      record.placeholder || record.preview || record.hidden || record.deleted ||
      record.published === false || record.active === false) return false;
  return [record.status, record.publicationStatus].every(s => s === undefined || s === 'published') &&
    [record.access, record.visibility].every(v => v === undefined || v === 'public');
}

export const validId = value => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
export const keyOf = (kind,id) => kind + ':' + id;

export function publicPath(kind,id) {
  if (!validId(id)) return null;
  switch (kind) {
    case 'condition': return '/institute/conditions-library/' + id;
    case 'sign':
    case 'symptom': return '/institute/clinical-signs?case=' + id;
    case 'module': return '/institute/' + id;
    // No public dictionary route has been approved.
    default: return null;
  }
}

// The owner pin is verified by the server, never by an input or a client claim.
export function queueAccess(session, isOwner) {
  const user = session?.user;
  return session?.isAdmin === true && user?.is_anonymous === false &&
    Boolean(user.email_confirmed_at) && Boolean(user.id) && isOwner(user) === true;
}
