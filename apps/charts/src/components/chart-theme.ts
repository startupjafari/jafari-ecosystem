import { createTheme } from '@startupjafari/charts';

/**
 * The JAFARI theme for every chart on this site, set once in <ChartProvider>.
 *
 * Tokens point at CSS variables: the JAFARI design tokens (--jf-*) for text,
 * hairlines and surfaces, and the site's validated series palette (--jfc-*, in
 * styles.css) with separate light and dark steps. The values switch with
 * <html data-theme>, so one theme object serves both modes and no chart needs
 * per-mode CSS of its own.
 */
export const jafariTheme = createTheme({
  fontFamily: 'inherit',
  fontSize: '12px',
  fontSizeSmall: '11px',
  fontSizeLarge: '13px',
  series: [1, 2, 3, 4, 5, 6, 7, 8].map((slot) => `var(--jfc-series-${slot})`),
  background: 'var(--jfc-bg, var(--jf-surface))',
  surface: 'var(--jf-surface-elevated)',
  textPrimary: 'var(--jf-text)',
  textSecondary: 'var(--jf-text-secondary)',
  textMuted: 'var(--jf-text-tertiary)',
  border: 'var(--jf-border-strong)',
  grid: 'var(--jfc-grid)',
  axis: 'var(--jf-border-strong)',
  crosshair: 'var(--jf-text-tertiary)',
  track: 'var(--jfc-track)',
  focus: 'var(--jf-accent)',
  onFill: 'var(--jfc-on-fill)',
  positive: 'var(--jf-success)',
  negative: 'var(--jf-danger)',
  warning: 'var(--jf-warning)',
  neutral: 'var(--jf-text-tertiary)',
  radius: '4px',
  tooltipRadius: '8px',
  tooltipShadow: 'var(--jf-shadow-md)',
});

/** Series colour reference for slot `n` (1-based), for charts that take explicit colours. */
export const series = (n: number) => `var(--jc-series-${n})`;
