// Date labels for content dates. Parsed by hand, never through Date,
// so the server's timezone cannot shift a month or day.

const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function month(m: string, input: string): number {
  const n = Number(m);
  if (n < 1 || n > 12) throw new Error(`Invalid month in "${input}"`);
  return n - 1;
}

/** "2026-03" → "Mar 2026" */
export function formatMonth(ym: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(ym);
  if (!match) throw new Error(`Expected YYYY-MM, got "${ym}"`);
  return `${SHORT[month(match[2], ym)]} ${match[1]}`;
}

/** ("2026-03", "2026-09") → "Mar 2026 – Sep 2026" */
export function formatRange(start: string, end: string): string {
  return `${formatMonth(start)} – ${formatMonth(end)}`;
}

/** "2026-12-15" → "15 December 2026" */
export function formatDay(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) throw new Error(`Expected YYYY-MM-DD, got "${iso}"`);
  const day = Number(match[3]);
  if (day < 1 || day > 31) throw new Error(`Invalid day in "${iso}"`);
  return `${day} ${LONG[month(match[2], iso)]} ${match[1]}`;
}
