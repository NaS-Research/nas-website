const chicagoDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Chicago',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function instituteWatchProgramming(videos, now = new Date(), random = Math.random) {
  if (!videos.length) return {feature: null, films: []};

  // Normalize the local calendar date before counting days so DST does not skip a film.
  const day = Math.floor(Date.parse(chicagoDate.format(now)) / 86_400_000);
  const ordered = videos.toSorted((a, b) => a.id.localeCompare(b.id, 'en'));
  const feature = ordered[((day % ordered.length) + ordered.length) % ordered.length];
  const films = videos.filter(video => video.id !== feature.id);
  for (let i = films.length - 1; i > 0; i--) {
    const next = Math.floor(random() * (i + 1));
    [films[i], films[next]] = [films[next], films[i]];
  }
  return {feature, films};
}

export function formatWatchDuration(duration) {
  if (!duration) return '';
  const [seconds, minutes, hours = 0] = duration.split(':').map(Number).reverse();
  const totalSeconds = hours * 3600 + minutes * 60 + seconds;
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return '';
  const roundedMinutes = Math.round(totalSeconds / 60);
  return roundedMinutes ? `${roundedMinutes} min` : '<1 min';
}
