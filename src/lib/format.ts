export function formatPKR(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return `PKR ${safe.toLocaleString('en-PK')}`;
}

export function formatPKRCompact(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  if (safe >= 1000) {
    const k = safe / 1000;
    const formatted = Number.isInteger(k) ? k.toString() : k.toFixed(1);
    return `PKR ${formatted}k`;
  }
  return `PKR ${safe}`;
}

export function formatPKRRange(min: number, max: number): string {
  return `${formatPKRCompact(min)}–${formatPKRCompact(max).replace('PKR ', '')}`;
}

/** "2026-12-28" -> "Mon 28 December" (read as a plain calendar date, never shifted by time zone). */
export function formatVisitDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, d)));
}
