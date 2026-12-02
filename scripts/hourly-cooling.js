// Scheduled runs may be delayed; use paired observations, not run times.
const HOUR_TOLERANCE_MINUTES = 15;
const OBSERVATION_TIME = /^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d)$/i;

export function hourlyCooling(previous, current) {
  if (!OBSERVATION_TIME.test(previous?.updateTime ?? '') ||
      !OBSERVATION_TIME.test(current?.obsTime ?? '')) return null;

  const elapsedMinutes = (Date.parse(current.obsTime) - Date.parse(previous.updateTime)) / 60_000;
  if (!Number.isFinite(elapsedMinutes) ||
      Math.abs(elapsedMinutes - 60) > HOUR_TOLERANCE_MINUTES) return null;

  const before = previous.feelsLike;
  const after = current.feelsLike;
  const isTemperature = value =>
    (typeof value === 'number' || (typeof value === 'string' && value.trim() !== '')) &&
    Number.isFinite(Number(value));
  if (!isTemperature(before) || !isTemperature(after)) return null;

  const drop = Number(before) - Number(after);
  return drop > 0 ? { drop, elapsedMinutes } : null;
}
