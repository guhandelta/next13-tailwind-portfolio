// Keep ferry times as strings so midnight and early-morning departures retain leading zeroes.
export function normalizeAnswer(value, variant) {
  const trimmed = value.trim()
  const normalized = variant === 'timetable' && /^\d{1,2}:\d{2}$/.test(trimmed)
    ? trimmed.replace(':', '').padStart(4, '0')
    : trimmed
  return /^\d+$/.test(normalized) ? normalized : null
}
