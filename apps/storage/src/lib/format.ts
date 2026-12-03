/**
 * Deterministic formatting (identical on the server and in the browser, no
 * Intl or locale lookups), mirroring the console's own formatters: binary
 * units with the same rounding, and thousands separated by commas.
 */
const UNITS = ['B', 'KiB', 'MiB', 'GiB', 'TiB'] as const;

/** 1536 → "1.5 KiB", 2421760 → "2.31 MiB". */
export function formatBytes(bytes: number): string {
  let value = Math.abs(bytes);
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const digits = unit === 0 || value >= 100 ? 0 : value >= 10 ? 1 : 2;
  const text = unit === 0 ? String(Math.round(value)) : String(Number(value.toFixed(digits)));
  return `${bytes < 0 ? '-' : ''}${text} ${UNITS[unit]}`;
}

/** 1234567 → "1,234,567". */
export function formatNumber(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** 0.364 → "36%". */
export function formatPercent(ratio: number): string {
  return `${Math.round(ratio * 100)}%`;
}

export function plural(count: number, one: string, other: string): string {
  return `${formatNumber(count)} ${count === 1 ? one : other}`;
}
