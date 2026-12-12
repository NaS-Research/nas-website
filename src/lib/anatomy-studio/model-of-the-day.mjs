const chicagoDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
const launchDay = Date.UTC(2026, 11, 12);
const millisecondsPerDay = 86_400_000;

export function getModelOfTheDay(models, now = new Date()) {
  if (!models.length) return null;

  const dateParts = Object.fromEntries(
    chicagoDate.formatToParts(now).map(({ type, value }) => [type, value]),
  );
  const day = Date.UTC(Number(dateParts.year), Number(dateParts.month) - 1, Number(dateParts.day));
  const dayIndex = Math.max(0, (day - launchDay) / millisecondsPerDay);
  return models[dayIndex % models.length];
}
