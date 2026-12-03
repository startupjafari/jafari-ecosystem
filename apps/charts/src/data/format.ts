const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const int = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** 12480 → "12,480" (fixed locale, identical on the server and in the browser). */
export function formatInt(value: number): string {
  return int.format(value);
}

/** "2025-08-29" → "29 Aug 2025", read from the string (no time zone involved). */
export function formatDay(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${Number(d)} ${MONTHS[Number(m) - 1] ?? ''} ${y}`;
}
