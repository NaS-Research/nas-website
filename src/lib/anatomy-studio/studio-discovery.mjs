export const studioDiscoveryStorageKey = 'nas-studio-discovery-v1';

export function nextStudioDiscovery(catalog, previous, random = Math.random) {
  const byId = new Map(catalog.map(model => [model.id, model]));
  const ids = [...byId.keys()];
  const catalogKey = JSON.stringify([...ids].sort());
  const remaining = previous?.catalogKey === catalogKey && Array.isArray(previous.remaining)
    ? [...new Set(previous.remaining)].filter(id => byId.has(id))
    : [];
  const picks = [];
  const count = Math.min(3, ids.length);

  while (picks.length < count) {
    if (remaining.length === 0) {
      remaining.push(...ids);
      for (let i = remaining.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
      }
    }

    // A batch can span two cycles. Keep any skipped IDs queued for the next visit.
    const index = remaining.findIndex(id => !picks.includes(id));
    picks.push(remaining.splice(index, 1)[0]);
  }

  return {
    models: picks.map(id => byId.get(id)),
    state: {catalogKey, remaining},
  };
}
