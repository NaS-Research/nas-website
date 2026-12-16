export const STUDIO_GUEST_LIMIT = 3;
export const studioGuestPath = '/institute/3d-studio';
export const studioGuestStorageKey = 'nas-studio-guest-models';

export function studioGuestHref(model, view) {
  const params = new URLSearchParams();
  if (typeof model === 'string' && /^[a-z0-9-]{1,80}$/.test(model)) params.set('model', model);
  else if (view === 'library') params.set('view', 'library');
  return params.size ? studioGuestPath + '?' + params : studioGuestPath;
}

export function reserveGuestModel(viewed, model, knownModels) {
  const previous = Array.isArray(viewed) ? viewed : [];
  const models = [...new Set(previous.filter(id => knownModels.has(id)))].slice(0, STUDIO_GUEST_LIMIT);
  if (!knownModels.has(model)) return { status: 'unknown', models };
  if (models.includes(model)) return { status: 'allowed', models };
  if (models.length === STUDIO_GUEST_LIMIT) return { status: 'limit', models };
  return { status: 'allowed', models: [...models, model] };
}
