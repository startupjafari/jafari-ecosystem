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

/**
 * Colours used by specific component families, per theme.
 * - `overlay`: dialog backdrop.
 * - `controlBorder`: boundary of small form controls (checkbox, switch track,
 *   radio) where the border is the only visual cue; meets 3:1 (WCAG 1.4.11)
 *   on bg, bgSubtle, surface and surfaceElevated.
 */
export interface ComponentColors {
  overlay: string;
  controlBorder: string;
}

export const componentColors: Record<ThemeName, ComponentColors> = {
  dark: { overlay: 'rgba(3, 5, 9, 0.72)', controlBorder: '#66748A' },
  light: { overlay: 'rgba(11, 18, 32, 0.36)', controlBorder: '#7D879A' },
};

export type StatusName = 'success' | 'warning' | 'danger' | 'info';

/**
 * Status colours used as *text* on their own tinted fill (`--jf-<status>-soft`),
 * e.g. in badges and callouts. Dark values equal the base status colours; light
 * values are darker so that small text keeps 4.5:1 on the tint.
 * CSS: `--jf-<status>-text`; Tailwind: `text-success-text` etc.
 */
export const statusText: Record<ThemeName, Record<StatusName, string>> = {
  dark: { success: '#35C99A', warning: '#F2B84B', danger: '#FF6B6B', info: '#6CA8FF' },
  light: { success: '#096A4E', warning: '#8A5100', danger: '#B02424', info: '#1658BE' },
};

/**
 * Accent used as text on the accent tint (`--jf-accent-soft`), per accent.
 * Dark: the accent text colour; light: the (darker) hover colour.
 * CSS: `--jf-<accent>-soft-text` and `--jf-accent-soft-text`; Tailwind: `text-accent-soft-text`.
 */
export const accentOnSoft: Record<ThemeName, Record<AccentId, string>> = {
  dark: {
    brand: '#6CA8FF',
    charts: '#6CA8FF',
    storage: '#35C99A',
    nano: '#B48EFF',
    terminal: '#F39A4A',
  },
  light: {
    brand: '#1D4FC4',
    charts: '#1554B5',
    storage: '#09664B',
    nano: '#5B30C0',
    terminal: '#8C440C',
  },
};

/**
 * Syntax highlighting palette for CodeBlock. Every colour meets 4.5:1 on the
 * code background (`bgSubtle`) and on `surface` / `surfaceElevated`.
 */
export interface SyntaxColors {
  plain: string;
  comment: string;
  keyword: string;
  string: string;
  number: string;
  function: string;
  type: string;
  property: string;
  punctuation: string;
  operator: string;
  tag: string;
  attr: string;
  variable: string;
}

export const syntaxColors: Record<ThemeName, SyntaxColors> = {
  dark: {
    plain: '#DCE3EE',
    comment: '#7F8B9F',
    keyword: '#FF8CBF',
    string: '#7EDDB0',
    number: '#F5B86A',
    function: '#8DB8FF',
    type: '#6CD0E6',
    property: '#B9C6DA',
    punctuation: '#8995A8',
    operator: '#A7B3C6',
    tag: '#6CD0E6',
    attr: '#C3A6FF',
    variable: '#C3A6FF',
  },
  light: {
    plain: '#182233',
    comment: '#5B6577',
    keyword: '#B4235F',
    string: '#0A7150',
    number: '#975900',
    function: '#1A5FCC',
    type: '#0B6A85',
    property: '#364256',
    punctuation: '#4B5667',
    operator: '#4B5667',
    tag: '#0B6A85',
    attr: '#6E3FDB',
    variable: '#6E3FDB',
  },
};

export const fontFamily = {
  sans: "'Geist Variable', 'Geist', 'Geist Fallback', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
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

export interface TypeStyle {
  /** CSS font-size; fluid styles use clamp(). */
  size: string;
  lineHeight: string;
  letterSpacing: string;
  weight: number;
  /** Mono styles use the mono family; the rest use sans. */
  family: 'sans' | 'mono';
  /** Eyebrow/overline is set in capitals. */
  uppercase?: boolean;
}

/**
 * Semantic type scale. CSS: `--jf-text-<name>`, `--jf-leading-<name>`,
 * `--jf-tracking-<name>`; Tailwind: `text-display`, `text-h1` … `text-caption`,
 * `text-code` (size + line-height + tracking + weight) and the `eyebrow` utility.
 * Fluid sizes scale between 390px and ~1440px viewports and never go below the
 * first clamp() argument, so zoom keeps working.
 */
export const typeScale = {
  display: {
    size: 'clamp(2.5rem, 1.75rem + 3.2vw, 4rem)',
    lineHeight: '1.04',
    letterSpacing: '-0.035em',
    weight: 600,
    family: 'sans',
  },
  h1: {
    size: 'clamp(2.125rem, 1.6rem + 2.2vw, 3rem)',
    lineHeight: '1.08',
    letterSpacing: '-0.03em',
    weight: 600,
    family: 'sans',
  },
  h2: {
    size: 'clamp(1.75rem, 1.4rem + 1.4vw, 2.375rem)',
    lineHeight: '1.14',
    letterSpacing: '-0.025em',
    weight: 600,
    family: 'sans',
  },
  h3: {
    size: 'clamp(1.25rem, 1.15rem + 0.45vw, 1.5rem)',
    lineHeight: '1.3',
    letterSpacing: '-0.015em',
    weight: 600,
    family: 'sans',
  },
  h4: {
    size: '1.125rem',
    lineHeight: '1.4',
    letterSpacing: '-0.01em',
    weight: 600,
    family: 'sans',
  },
  lead: {
    size: 'clamp(1.0625rem, 1rem + 0.3vw, 1.25rem)',
    lineHeight: '1.6',
    letterSpacing: '-0.005em',
    weight: 400,
    family: 'sans',
  },
  body: { size: '1rem', lineHeight: '1.65', letterSpacing: '0em', weight: 400, family: 'sans' },
  small: {
    size: '0.875rem',
    lineHeight: '1.55',
    letterSpacing: '0em',
    weight: 400,
    family: 'sans',
  },
  caption: {
    size: '0.75rem',
    lineHeight: '1.45',
    letterSpacing: '0.005em',
    weight: 400,
    family: 'sans',
  },
  code: { size: '0.8125rem', lineHeight: '1.7', letterSpacing: '0em', weight: 400, family: 'mono' },
  eyebrow: {
    size: '0.75rem',
    lineHeight: '1.3',
    letterSpacing: '0.08em',
    weight: 500,
    family: 'mono',
    uppercase: true,
  },
} as const satisfies Record<string, TypeStyle>;

export type TypeStyleName = keyof typeof typeScale;

/** 4px base grid. Tailwind's spacing scale uses the same 0.25rem step (`p-1` = 4px). */
export const space = {
  0: '0',
  0.5: '0.125rem',
  1: '0.25rem',
  1.5: '0.375rem',
  2: '0.5rem',
  2.5: '0.625rem',
  3: '0.75rem',
  4: '1rem',
  5: '1.25rem',
  6: '1.5rem',
  7: '1.75rem',
  8: '2rem',
  9: '2.25rem',
  10: '2.5rem',
  12: '3rem',
  14: '3.5rem',
  16: '4rem',
  20: '5rem',
  24: '6rem',
  28: '7rem',
  32: '8rem',
  40: '10rem',
} as const;

/**
 * Fluid vertical rhythm for page sections and the horizontal page gutter.
 * CSS: `--jf-section-sm|md|lg`, `--jf-gutter`.
 */
export const sectionSpace = {
  sm: 'clamp(3rem, 2.25rem + 3vw, 5rem)',
  md: 'clamp(4rem, 2.75rem + 5vw, 7rem)',
  lg: 'clamp(5rem, 3.25rem + 7vw, 9rem)',
} as const;

export const gutter = 'clamp(1.25rem, 0.75rem + 2vw, 2rem)';

/** Small radii by design: components are crisp, not bubbly. */
export const radius = {
  xs: '4px',
  sm: '6px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  full: '9999px',
} as const;

/**
 * Elevation. `edge` is the hairline top highlight of raised surfaces in the dark
 * theme (CSS `--jf-edge-highlight`, Tailwind `shadow-edge`); it is a no-op in light.
 */
export const shadow = {
  dark: {
    sm: '0 1px 2px rgba(0, 0, 0, 0.4)',
    md: '0 8px 24px -8px rgba(0, 0, 0, 0.6)',
    lg: '0 24px 64px -16px rgba(0, 0, 0, 0.7)',
    edge: 'inset 0 1px 0 rgba(255, 255, 255, 0.04)',
  },
  light: {
    sm: '0 1px 2px rgba(11, 18, 32, 0.06)',
    md: '0 8px 24px -8px rgba(11, 18, 32, 0.12)',
    lg: '0 24px 64px -16px rgba(11, 18, 32, 0.18)',
    edge: 'inset 0 0 0 transparent',
  },
} as const;

/**
 * Restrained gradients. They reference other tokens, so they follow the theme
 * and the current accent. CSS: `--jf-gradient-<name>`; utilities:
 * `gradient-hairline`, `gradient-accent-hairline`, `gradient-accent-glow`,
 * `gradient-surface`.
 */
export const gradient = {
  /** Horizontal hairline that fades out at both ends (section dividers). */
  hairline:
    'linear-gradient(90deg, transparent, var(--jf-border-strong) 20%, var(--jf-border-strong) 80%, transparent)',
  /** Accent hairline for the top edge of highlighted panels. */
  accentHairline: 'linear-gradient(90deg, transparent, var(--jf-accent) 50%, transparent)',
  /** Very soft accent glow from the top centre (hero backgrounds). Opaque layers only. */
  accentGlow:
    'radial-gradient(60% 50% at 50% 0%, color-mix(in srgb, var(--jf-accent) 12%, transparent), transparent 70%)',
  /** Surface that fades into the page background, top to bottom. */
  surface: 'linear-gradient(180deg, var(--jf-surface), var(--jf-bg-subtle))',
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

/** Accent ids in a stable order (brand first). */
export const ACCENT_IDS: readonly AccentId[] = ['brand', 'charts', 'storage', 'nano', 'terminal'];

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

/**
 * Composite `#RRGGBB` `top` over `bottom` at `alpha` (0–1), like
 * `color-mix(in srgb, top alpha%, transparent)` painted on an opaque `bottom`.
 * Used to check the contrast of text on tinted (`*-soft`) fills.
 */
export function mixHex(top: string, bottom: string, alpha: number): string {
  const t = Number.parseInt(top.replace('#', ''), 16);
  const b = Number.parseInt(bottom.replace('#', ''), 16);
  const channel = (shift: number) =>
    Math.round(((t >> shift) & 255) * alpha + ((b >> shift) & 255) * (1 - alpha));
  const hex = (channel(16) << 16) | (channel(8) << 8) | channel(0);
  return `#${hex.toString(16).padStart(6, '0').toUpperCase()}`;
}

/** Percentage of the accent/status colour in `*-soft` fills, per theme (`--jf-soft-mix`). */
export const softMix: Record<ThemeName, number> = { dark: 0.14, light: 0.1 };
