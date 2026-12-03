/**
 * JAFARI design tokens — the single source of truth.
 *
 * `tokens.css` mirrors these values as CSS custom properties (`--jf-*`).
 * A unit test keeps the two in sync and checks the WCAG contrast of the
 * text/background pairs, so edit both files together.
 */

export type ThemeName = 'dark' | 'light';
export type ProductId = 'charts' | 'storage' | 'nano' | 'terminal';
/** `brand` is the JAFARI parent accent used by jafari.tech itself. */
export type AccentId = 'brand' | ProductId;

export interface ThemeColors {
  /** Page background. */
  bg: string;
  /** Alternate section background. */
  bgSubtle: string;
  /** Cards, panels. */
  surface: string;
  /** Menus, dialogs, raised panels. */
  surfaceElevated: string;
  /** Hover fill for interactive rows on surface. */
  surfaceHover: string;
  text: string;
  textSecondary: string;
  /** Meta text. Passes AA (4.5:1) on bg, bgSubtle, surface and surfaceElevated. */
  textTertiary: string;
  border: string;
  borderStrong: string;
  /** Focus ring outer halo (accent is used for the ring itself). */
  focusRing: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
}

export interface AccentColors {
  /** Fill colour: primary buttons, indicators, chart series. */
  accent: string;
  accentHover: string;
  /** Text/icon colour on an `accent` fill. */
  accentFg: string;
  /** Accent used as text or link colour on the page background. */
  accentText: string;
}

export const colors: Record<ThemeName, ThemeColors> = {
  dark: {
    bg: '#080B12',
    bgSubtle: '#0D121C',
    surface: '#131B29',
    surfaceElevated: '#192436',
    surfaceHover: '#1E2A3E',
    text: '#F4F7FC',
    textSecondary: '#8995A8',
    textTertiary: '#7F8B9F',
    border: '#202B3A',
    borderStrong: '#2C3A4E',
    focusRing: 'rgba(108, 168, 255, 0.35)',
    success: '#35C99A',
    warning: '#F2B84B',
    danger: '#FF6B6B',
    info: '#6CA8FF',
  },
  light: {
    bg: '#FAFBFD',
    bgSubtle: '#F2F5F9',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    surfaceHover: '#EEF2F7',
    text: '#0B1220',
    textSecondary: '#4B5667',
    textTertiary: '#5B6577',
    border: '#E2E7EF',
    borderStrong: '#CDD5E1',
    focusRing: 'rgba(37, 99, 235, 0.28)',
    success: '#0B7A5A',
    warning: '#9A5B00',
    danger: '#C42B2B',
    info: '#1A66D9',
  },
};

/** Product accents as specified by the brand (dark theme values are canonical). */
export const productAccent: Record<ProductId, string> = {
  charts: '#438FFF',
  storage: '#35C99A',
  nano: '#A77AFF',
  terminal: '#F39A4A',
};

export const accents: Record<ThemeName, Record<AccentId, AccentColors>> = {
  dark: {
    brand: {
      accent: '#6CA8FF',
      accentHover: '#8ABBFF',
      accentFg: '#080B12',
      accentText: '#6CA8FF',
    },
    charts: {
      accent: '#438FFF',
      accentHover: '#64A3FF',
      accentFg: '#080B12',
      accentText: '#6CA8FF',
    },
    storage: {
      accent: '#35C99A',
      accentHover: '#52D6AC',
      accentFg: '#080B12',
      accentText: '#35C99A',
    },
    nano: { accent: '#A77AFF', accentHover: '#B994FF', accentFg: '#080B12', accentText: '#B48EFF' },
    terminal: {
      accent: '#F39A4A',
      accentHover: '#F6AE6B',
      accentFg: '#080B12',
      accentText: '#F39A4A',
    },
  },
  light: {
    brand: {
      accent: '#2563EB',
      accentHover: '#1D4FC4',
      accentFg: '#FFFFFF',
      accentText: '#1A66D9',
    },
    charts: {
      accent: '#1A66D9',
      accentHover: '#1554B5',
      accentFg: '#FFFFFF',
      accentText: '#1A66D9',
    },
    storage: {
      accent: '#0B7A5A',
      accentHover: '#09664B',
      accentFg: '#FFFFFF',
      accentText: '#0B7A5A',
    },
    nano: { accent: '#6E3FDB', accentHover: '#5B30C0', accentFg: '#FFFFFF', accentText: '#6E3FDB' },
    terminal: {
      accent: '#A8520F',
      accentHover: '#8C440C',
      accentFg: '#FFFFFF',
      accentText: '#A8520F',
    },
  },
};

export const fontFamily = {
  sans: "'Geist Variable', 'Geist', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  mono: "'Geist Mono Variable', 'Geist Mono', ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace",
} as const;

/**
 * Type scale (rem at 16px root). Display sizes are fluid via clamp() in CSS;
 * the values here are their maximums.
 */
export const fontSize = {
  xs: '0.75rem',
  sm: '0.875rem',
  base: '1rem',
  lg: '1.125rem',
  xl: '1.25rem',
  '2xl': '1.5rem',
  '3xl': '1.875rem',
  '4xl': '2.375rem',
  '5xl': '3rem',
  display: '4rem',
} as const;

export const fontWeight = { regular: 400, medium: 500, semibold: 600, bold: 700 } as const;

/** 4px base grid. */
export const space = {
  0: '0',
  1: '0.25rem',
  2: '0.5rem',
  3: '0.75rem',
  4: '1rem',
  5: '1.25rem',
  6: '1.5rem',
  8: '2rem',
  10: '2.5rem',
  12: '3rem',
  16: '4rem',
  20: '5rem',
  24: '6rem',
  32: '8rem',
} as const;

/** Small radii by design: components are crisp, not bubbly. */
export const radius = {
  xs: '4px',
  sm: '6px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  full: '9999px',
} as const;

export const shadow = {
  dark: {
    sm: '0 1px 2px rgba(0, 0, 0, 0.4)',
    md: '0 8px 24px -8px rgba(0, 0, 0, 0.6)',
    lg: '0 24px 64px -16px rgba(0, 0, 0, 0.7)',
  },
  light: {
    sm: '0 1px 2px rgba(11, 18, 32, 0.06)',
    md: '0 8px 24px -8px rgba(11, 18, 32, 0.12)',
    lg: '0 24px 64px -16px rgba(11, 18, 32, 0.18)',
  },
} as const;

export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1440,
} as const;

export const layout = {
  /** Max content width of marketing pages. */
  container: '1200px',
  /** Wide container for showcases. */
  containerWide: '1360px',
  /** Readable text measure. */
  prose: '68ch',
  headerHeight: '64px',
  subnavHeight: '48px',
} as const;

export const motion = {
  duration: { instant: 80, fast: 150, base: 220, slow: 360, slower: 600 },
  easing: {
    standard: 'cubic-bezier(0.2, 0, 0, 1)',
    emphasized: 'cubic-bezier(0.3, 0, 0, 1.2)',
    exit: 'cubic-bezier(0.4, 0, 1, 1)',
    linear: 'linear',
  },
} as const;

export const zIndex = {
  base: 0,
  sticky: 40,
  header: 50,
  overlay: 60,
  dialog: 70,
  toast: 80,
  tooltip: 90,
} as const;

/** WCAG 2.x relative luminance of a #RRGGBB colour. */
export function luminance(hex: string): number {
  const n = Number.parseInt(hex.replace('#', ''), 16);
  const channels = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

/** WCAG contrast ratio between two #RRGGBB colours (1–21). */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
