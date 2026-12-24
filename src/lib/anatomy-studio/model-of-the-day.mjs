const chicagoDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
const launchDay = Date.UTC(2026, 11, 12);
const millisecondsPerDay = 86_400_000;

function getChicagoDay(now) {
  const dateParts = Object.fromEntries(
    chicagoDate.formatToParts(now).map(({ type, value }) => [type, value]),
  );
  return Date.UTC(Number(dateParts.year), Number(dateParts.month) - 1, Number(dateParts.day));
}

export function getChicagoDayOrdinal(now = new Date()) {
  return getChicagoDay(now) / millisecondsPerDay;
}

export function getModelOfTheDay(models, now = new Date()) {
  if (!models.length) return null;

  const dayIndex = Math.max(0, (getChicagoDay(now) - launchDay) / millisecondsPerDay);
  return models[dayIndex % models.length];
}

export function getNextChicagoMidnight(now = new Date()) {
  const today = getChicagoDay(now);
  let lower = now.getTime();
  // The longest Chicago calendar day lasts 25 hours when daylight saving time ends.
  let upper = lower + 26 * 60 * 60 * 1_000;
  while (upper - lower > 1) {
    const midpoint = Math.floor((lower + upper) / 2);
    if (getChicagoDay(midpoint) === today) lower = midpoint;
    else upper = midpoint;
  }
  return upper;
}

// Keep views left open across midnight and catch up when a suspended tab resumes.
export function watchChicagoDay(onDay) {
  let day;
  let timer;
  function update() {
    const now = new Date();
    const today = getChicagoDay(now);
    if (today !== day) {
      day = today;
      onDay(now);
    }
    window.clearTimeout(timer);
    timer = window.setTimeout(update, Math.max(1, getNextChicagoMidnight(now) - Date.now()));
  }

  update();
  document.addEventListener("visibilitychange", update);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", update);
  };
}
// Keep only public IDs locally. An insertion joins the unfinished cycle instead
// of shifting yesterday's pick into today's position. Never trust stored assets.
export function dailySelection(models, now, previous) {
  if (!models.length) return {model:null, state:null};
  const day = getChicagoDayOrdinal(now);
  const byId = new Map(models.map(model => [model.id, model]));
  const ids = [...byId.keys()];
  const offset = Math.max(0, day - launchDay / millisecondsPerDay);
  let order = ids;
  let index = offset % ids.length;
  if (Array.isArray(previous?.order) && Number.isSafeInteger(previous.day) && previous.day <= day &&
      Number.isSafeInteger(previous.index) && previous.index >= 0 && previous.index < previous.order.length &&
      new Set(previous.order).size === previous.order.length) {
    const elapsed = previous.index + day - previous.day;
    // Keep the served prefix and remove retired models from the pending queue.
    const known = new Set(previous.order);
    const additions = ids.filter(id => !known.has(id));
    const served = previous.order.slice(0, elapsed).filter(id => byId.has(id));
    const pending = previous.order.slice(elapsed).filter(id => byId.has(id));
    order = [...served, ...pending, ...additions];
    index = (served.length + Math.max(0, elapsed - previous.order.length)) % order.length;
  }
  return {model:byId.get(order[index]), state:{day, order, index}};
}

export function watchDailyModel(models, placement, update) {
  const key = 'nas:studio:daily:v1:' + placement;
  return watchChicagoDay(now => {
    let previous;
    try { previous = JSON.parse(window.localStorage.getItem(key)); } catch {}
    const {model, state} = dailySelection(models, now, previous);
    try { if (state) window.localStorage.setItem(key, JSON.stringify(state)); } catch {}
    update(model);
  });
}
