export function memberName(user) {
  const metadata = user?.user_metadata || {};
  for (const value of [metadata.full_name, metadata.name, metadata.given_name]) {
    if (typeof value !== 'string') continue;
    const name = value.replace(/[\u0000-\u001f\u007f]/g, '').trim().replace(/\s+/g, ' ');
    if (name && !name.includes('@')) return Array.from(name).slice(0, 100).join('');
  }
  return '';
}
// Prefer the account's given name; full identity remains available for account settings.
export function memberFirstName(user) {
 const metadata=user?.user_metadata||{};
 for(const value of [metadata.given_name,metadata.first_name]){
  if(typeof value!=='string')continue;
  const name=value.replace(/[\u0000-\u001f\u007f]/g,'').trim().replace(/\s+/g,' ');
  if(name&&!name.includes('@'))return Array.from(name).slice(0,100).join('');
 }
 return memberName(user).split(/\s+/)[0]||'';
}
// The navbar needs at most two initials from the verified profile.
export function memberInitials(user) {
 const metadata = user?.user_metadata || {};
 const initial = value => typeof value === 'string' && !value.includes('@')
  ? value.trim().match(/\p{L}/u)?.[0] || ''
  : '';
 const first = initial(metadata.given_name) || initial(metadata.first_name);
 const last = initial(metadata.family_name) || initial(metadata.last_name);
 if (first || last) return first + last;
 const names = memberName(user).split(' ');
 return initial(names[0]) + (names.length > 1 ? initial(names.at(-1)) : '');
}
export const resumePath = row => `${row.path}${row.progress?.lastSection ? '#' + encodeURIComponent(row.progress.lastSection) : ''}`;
export const canResumeLesson = row => row.item.type === 'module'
  && !row.progress?.completed
  && row.item.sections.includes(row.progress?.lastSection);
export const hasActivity = row => Boolean(row.progress?.lastSection || row.progress?.completed || Object.keys(row.practices || {}).length);
export function workspaceLists(items) {
  const history = items.filter(hasActivity);
  return {history, continued: history.filter(row => !row.progress?.completed), saved: items.filter(row => row.saved),
    notes: items.flatMap(row => Object.entries(row.notes || {}).filter(([, text]) => text.trim()).map(([section, text]) => ({...row, section, text})))};
}
