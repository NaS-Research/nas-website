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
