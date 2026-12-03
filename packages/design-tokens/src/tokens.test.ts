import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ACCENT_IDS,
  accentOnSoft,
  accents,
  colors,
  componentColors,
  contrastRatio,
  fontFamily,
  gutter,
  layout,
  mixHex,
  motion,
  productAccent,
  radius,
  sectionSpace,
  shadow,
  softMix,
  statusText,
  syntaxColors,
  typeScale,
  zIndex,
  type ThemeName,
} from './index';

/**
 * WCAG 2.x thresholds used below.
 * - TEXT (1.4.3, normal-size text): 4.5:1. Applied to every text colour token,
 *   including small text such as badges, captions and code.
 * - UI (1.4.11, non-text contrast / large text): 3:1. Applied only to graphical
 *   boundaries that identify a control (checkbox/switch borders, accent fills
 *   used as indicators and focus rings).
 * Hairline borders (`border`, `border-strong`) are decorative separators and
 * are deliberately not held to 3:1; text fields are identified by their label
 * and fill, and their focus state uses the accent (checked below).
 */
const TEXT = 4.5;
const UI = 3;

const THEMES: ThemeName[] = ['dark', 'light'];

// Read from disk: the test environment does not process CSS imports.
const css = readFileSync(join(import.meta.dirname, 'tokens.css'), 'utf8');

/**
 * Declarations of the first rule whose selector list contains `selector`
 * (or, with `exact`, consists of exactly that one selector).
 */
function block(selector: string, exact = false): Map<string, string> {
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g);
  for (const [, selectors, body] of rules) {
    const list = selectors!.split(',').map((s) => s.trim());
    if (exact ? list.length === 1 && list[0] === selector : list.includes(selector)) {
      const map = new Map<string, string>();
      for (const decl of body!.split(';')) {
        const i = decl.indexOf(':');
        if (i === -1) continue;
        const name = decl.slice(0, i).trim();
        if (name.startsWith('--'))
          map.set(
            name,
            decl
              .slice(i + 1)
              .trim()
              .replace(/\s+/g, ' '),
          );
      }
      return map;
    }
  }
  throw new Error(`No rule for ${selector} in tokens.css`);
}

const norm = (v: string) => v.toLowerCase().replace(/\s+/g, ' ').replace(/,\s*/g, ', ').trim();
const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

const themeBlock: Record<ThemeName, Map<string, string>> = {
  dark: block("[data-theme='dark']"),
  light: block("[data-theme='light']"),
};
const rootBlock = block(':root', true);

function cssVar(theme: ThemeName | null, name: string): string {
  const map = theme ? themeBlock[theme] : rootBlock;
  const value = map.get(name);
  if (value === undefined) throw new Error(`${name} missing in tokens.css (${theme ?? 'root'})`);
  return value;
}

describe('tokens.css mirrors index.ts', () => {
  it.each(THEMES)('theme colours (%s)', (theme) => {
    for (const [key, value] of Object.entries(colors[theme])) {
      expect(norm(cssVar(theme, `--jf-${kebab(key)}`)), key).toBe(norm(value));
    }
  });

  it.each(THEMES)('accent colours (%s)', (theme) => {
    for (const id of ACCENT_IDS) {
      const a = accents[theme][id];
      expect(norm(cssVar(theme, `--jf-${id}`))).toBe(norm(a.accent));
      expect(norm(cssVar(theme, `--jf-${id}-hover`))).toBe(norm(a.accentHover));
      expect(norm(cssVar(theme, `--jf-${id}-fg`))).toBe(norm(a.accentFg));
      expect(norm(cssVar(theme, `--jf-${id}-text`))).toBe(norm(a.accentText));
      expect(norm(cssVar(theme, `--jf-${id}-soft-text`))).toBe(norm(accentOnSoft[theme][id]));
    }
  });

  it.each(THEMES)('status text, component and syntax colours (%s)', (theme) => {
    for (const [key, value] of Object.entries(statusText[theme])) {
      expect(norm(cssVar(theme, `--jf-${key}-text`)), key).toBe(norm(value));
    }
    for (const [key, value] of Object.entries(componentColors[theme])) {
      expect(norm(cssVar(theme, `--jf-${kebab(key)}`)), key).toBe(norm(value));
    }
    for (const [key, value] of Object.entries(syntaxColors[theme])) {
      expect(norm(cssVar(theme, `--jf-syntax-${key}`)), key).toBe(norm(value));
    }
  });

  it.each(THEMES)('shadows and soft-fill mix (%s)', (theme) => {
    const s = shadow[theme];
    expect(norm(cssVar(theme, '--jf-shadow-sm'))).toBe(norm(s.sm));
    expect(norm(cssVar(theme, '--jf-shadow-md'))).toBe(norm(s.md));
    expect(norm(cssVar(theme, '--jf-shadow-lg'))).toBe(norm(s.lg));
    expect(norm(cssVar(theme, '--jf-edge-highlight'))).toBe(norm(s.edge));
    expect(cssVar(theme, '--jf-soft-mix')).toBe(`${Math.round(softMix[theme] * 100)}%`);
  });

  it('dark is the default theme (:root shares the dark block)', () => {
    expect(css).toMatch(/:root,\s*\[data-theme='dark'\]\s*\{/);
    expect(block(':root')).toEqual(themeBlock.dark);
  });

  it('product accents equal the canonical dark accent fills', () => {
    for (const [id, hex] of Object.entries(productAccent)) {
      expect(accents.dark[id as keyof typeof productAccent].accent).toBe(hex);
    }
  });

  it('theme-independent tokens', () => {
    expect(norm(cssVar(null, '--jf-font-sans'))).toBe(norm(fontFamily.sans));
    expect(norm(cssVar(null, '--jf-font-mono'))).toBe(norm(fontFamily.mono));
    for (const [key, value] of Object.entries(radius)) {
      expect(cssVar(null, `--jf-radius-${key}`)).toBe(value);
    }
    for (const [key, value] of Object.entries(motion.duration)) {
      expect(cssVar(null, `--jf-duration-${key}`)).toBe(`${value}ms`);
    }
    for (const key of ['standard', 'emphasized', 'exit'] as const) {
      expect(cssVar(null, `--jf-ease-${key}`)).toBe(motion.easing[key]);
    }
    for (const [key, value] of Object.entries(zIndex)) {
      if (key === 'base') continue;
      expect(cssVar(null, `--jf-z-${key}`)).toBe(String(value));
    }
    expect(cssVar(null, '--jf-container')).toBe(layout.container);
    expect(cssVar(null, '--jf-container-wide')).toBe(layout.containerWide);
    expect(cssVar(null, '--jf-prose')).toBe(layout.prose);
    expect(cssVar(null, '--jf-header-height')).toBe(layout.headerHeight);
    expect(cssVar(null, '--jf-subnav-height')).toBe(layout.subnavHeight);
    expect(cssVar(null, '--jf-gutter')).toBe(gutter);
    for (const [key, value] of Object.entries(sectionSpace)) {
      expect(cssVar(null, `--jf-section-${key}`)).toBe(value);
    }
  });

  it('type scale', () => {
    for (const [name, style] of Object.entries(typeScale)) {
      expect(cssVar(null, `--jf-text-${name}`), name).toBe(style.size);
      expect(cssVar(null, `--jf-leading-${name}`), name).toBe(style.lineHeight);
      expect(cssVar(null, `--jf-tracking-${name}`), name).toBe(style.letterSpacing);
      expect(cssVar(null, `--jf-weight-${name}`), name).toBe(String(style.weight));
    }
  });

  it('every accent has a data-accent rule that maps all accent variables', () => {
    for (const id of ACCENT_IDS) {
      const map = block(`[data-accent='${id}']`);
      expect(map.get('--jf-accent')).toBe(`var(--jf-${id})`);
      expect(map.get('--jf-accent-hover')).toBe(`var(--jf-${id}-hover)`);
      expect(map.get('--jf-accent-fg')).toBe(`var(--jf-${id}-fg)`);
      expect(map.get('--jf-accent-text')).toBe(`var(--jf-${id}-text)`);
      expect(map.get('--jf-accent-soft-text')).toBe(`var(--jf-${id}-soft-text)`);
    }
  });
});

describe('WCAG contrast', () => {
  const surfaces = ['bg', 'bgSubtle', 'surface', 'surfaceElevated'] as const;

  describe.each(THEMES)('%s theme', (theme) => {
    const c = colors[theme];

    it.each(['text', 'textSecondary', 'textTertiary'] as const)(
      `%s ≥ ${TEXT}:1 on bg, bg-subtle, surface, surface-elevated`,
      (fg) => {
        for (const bg of surfaces) {
          expect(contrastRatio(c[fg], c[bg]), `${fg} on ${bg}`).toBeGreaterThanOrEqual(TEXT);
        }
      },
    );

    it(`text and text-secondary ≥ ${TEXT}:1 on surface-hover (hovered rows)`, () => {
      expect(contrastRatio(c.text, c.surfaceHover)).toBeGreaterThanOrEqual(TEXT);
      expect(contrastRatio(c.textSecondary, c.surfaceHover)).toBeGreaterThanOrEqual(TEXT);
    });

    it(`status colours ≥ ${TEXT}:1 as text on bg, bg-subtle, surface, surface-elevated`, () => {
      for (const s of ['success', 'warning', 'danger', 'info'] as const) {
        for (const bg of surfaces) {
          expect(contrastRatio(c[s], c[bg]), `${s} on ${bg}`).toBeGreaterThanOrEqual(TEXT);
        }
      }
    });

    it(`status text ≥ ${TEXT}:1 on its own tinted fill`, () => {
      for (const s of ['success', 'warning', 'danger', 'info'] as const) {
        for (const bg of surfaces) {
          const fill = mixHex(c[s], c[bg], softMix[theme]);
          expect(
            contrastRatio(statusText[theme][s], fill),
            `${s} on ${s}-soft over ${bg}`,
          ).toBeGreaterThanOrEqual(TEXT);
        }
      }
    });

    it.each(ACCENT_IDS)(
      `accent "%s": accent-fg on accent and on accent-hover ≥ ${TEXT}:1`,
      (id) => {
        const a = accents[theme][id];
        expect(contrastRatio(a.accentFg, a.accent)).toBeGreaterThanOrEqual(TEXT);
        expect(contrastRatio(a.accentFg, a.accentHover)).toBeGreaterThanOrEqual(TEXT);
      },
    );

    it.each(ACCENT_IDS)(
      `accent "%s": accent-text ≥ ${TEXT}:1 on bg, bg-subtle, surface, surface-elevated`,
      (id) => {
        const a = accents[theme][id];
        for (const bg of surfaces) {
          expect(contrastRatio(a.accentText, c[bg]), `${id} text on ${bg}`).toBeGreaterThanOrEqual(
            TEXT,
          );
        }
      },
    );

    it.each(ACCENT_IDS)(`accent "%s": accent-soft-text ≥ ${TEXT}:1 on the accent tint`, (id) => {
      const a = accents[theme][id];
      for (const bg of surfaces) {
        const fill = mixHex(a.accent, c[bg], softMix[theme]);
        expect(
          contrastRatio(accentOnSoft[theme][id], fill),
          `${id} on soft over ${bg}`,
        ).toBeGreaterThanOrEqual(TEXT);
      }
    });

    it.each(ACCENT_IDS)(
      `accent "%s": accent fill ≥ ${UI}:1 against bg and surface (focus ring, indicators)`,
      (id) => {
        const a = accents[theme][id];
        for (const bg of surfaces) {
          expect(contrastRatio(a.accent, c[bg]), `${id} fill on ${bg}`).toBeGreaterThanOrEqual(UI);
        }
      },
    );

    it(`control-border ≥ ${UI}:1 on bg, bg-subtle, surface, surface-elevated`, () => {
      for (const bg of surfaces) {
        expect(
          contrastRatio(componentColors[theme].controlBorder, c[bg]),
          `control-border on ${bg}`,
        ).toBeGreaterThanOrEqual(UI);
      }
    });

    it(`syntax colours ≥ ${TEXT}:1 on code background and surfaces`, () => {
      for (const [key, value] of Object.entries(syntaxColors[theme])) {
        for (const bg of surfaces) {
          expect(contrastRatio(value, c[bg]), `syntax ${key} on ${bg}`).toBeGreaterThanOrEqual(
            TEXT,
          );
        }
      }
    });
  });
});

describe('contrast helpers', () => {
  it('computes known ratios', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#777777', '#777777')).toBe(1);
  });
  it('mixHex composites like color-mix over an opaque base', () => {
    expect(mixHex('#FFFFFF', '#000000', 0.5)).toBe('#808080');
    expect(mixHex('#123456', '#ABCDEF', 1)).toBe('#123456');
    expect(mixHex('#123456', '#ABCDEF', 0)).toBe('#ABCDEF');
  });
});
