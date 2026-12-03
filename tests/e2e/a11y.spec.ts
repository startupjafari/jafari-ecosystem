/**
 * Accessibility, on every page (sitemaps + 404):
 *  - axe-core, WCAG 2.0 / 2.1 / 2.2 level A + AA rules, in the dark AND the light theme:
 *    `serious` and `critical` violations fail; `moderate`/`minor` are attached as annotations;
 *  - exactly one <h1>; heading levels never skip (h2 → h4);
 *  - every interactive element has an accessible name (Chromium accessibility tree);
 *  - <html lang> is set;
 *  - with `prefers-reduced-motion: reduce` no CSS animation/transition longer than 0.01 s is
 *    running, and no requestAnimationFrame loop keeps running.
 *
 * Pages are audited with reduced motion emulated so content behind reveal animations is fully
 * visible to axe (colour contrast on half-faded text is not meaningful).
 */
import AxeBuilder from '@axe-core/playwright';
import { type Result } from 'axe-core';
import { type Page } from '@playwright/test';
import { expect, test } from './support/fixtures';
import { currentTheme, openPage, presetTheme, scrollThrough, type Theme } from './support/helpers';
import { ALL_PAGES } from './support/sites';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const BLOCKING_IMPACTS = new Set(['serious', 'critical']);
const THEMES: readonly Theme[] = ['dark', 'light'];

/** Roles that must carry an accessible name. */
const INTERACTIVE_ROLES = new Set([
  'button',
  'checkbox',
  'combobox',
  'link',
  'listbox',
  'menuitem',
  'menuitemcheckbox',
  'menuitemradio',
  'option',
  'radio',
  'searchbox',
  'slider',
  'spinbutton',
  'switch',
  'tab',
  'textbox',
  'treeitem',
]);

/** A CSS animation/transition counts as motion when one iteration lasts longer than this. */
const MAX_REDUCED_MOTION_MS = 10;
/** rAF callbacks allowed during one idle second under reduced motion (a loop runs ~60). */
const MAX_IDLE_FRAMES_PER_SECOND = 5;

test.use({ reducedMotion: 'reduce' });

function formatViolations(violations: Result[]): string {
  return violations
    .map((v) => {
      const nodes = v.nodes
        .slice(0, 6)
        .map((n) => {
          const summary = (n.failureSummary ?? '').split('\n').slice(1, 2).join(' ').trim();
          return `${n.target.join(' ')}${summary ? ` — ${summary}` : ''}`;
        })
        .join('\n      ');
      const more = v.nodes.length > 6 ? `\n      … and ${v.nodes.length - 6} more` : '';
      return `[${v.impact}] ${v.id}: ${v.help}\n      ${nodes}${more}`;
    })
    .join('\n  ');
}

for (const theme of THEMES) {
  test.describe(`axe ${theme}`, () => {
    for (const target of ALL_PAGES) {
      test(target.label, async ({ page, guard }, testInfo) => {
        await presetTheme(page, theme);
        await openPage(page, target, guard);
        await scrollThrough(page);
        expect(await currentTheme(page), `page renders in the ${theme} theme`).toBe(theme);

        const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
        await testInfo.attach(`axe-${theme}.json`, {
          body: JSON.stringify(results.violations, null, 2),
          contentType: 'application/json',
        });
        const blocking = results.violations.filter((v) => BLOCKING_IMPACTS.has(v.impact ?? ''));
        const other = results.violations.filter((v) => !BLOCKING_IMPACTS.has(v.impact ?? ''));
        if (other.length > 0) {
          testInfo.annotations.push({
            type: 'axe (non-blocking)',
            description: other.map((v) => `${v.impact} ${v.id} ×${v.nodes.length}`).join(', '),
          });
        }
        expect(
          blocking,
          `serious/critical axe violations (${theme}):\n  ${formatViolations(blocking)}`,
        ).toEqual([]);
      });
    }
  });
}

interface HeadingInfo {
  level: number;
  text: string;
}

async function headings(page: Page): Promise<HeadingInfo[]> {
  return page.evaluate(() => {
    const hidden = (el: Element) =>
      Boolean(el.closest('[hidden], [aria-hidden="true"], template')) ||
      !(el as HTMLElement).checkVisibility({ visibilityProperty: true });
    return [...document.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"]')]
      .filter((el) => !hidden(el))
      .map((el) => {
        const aria = el.getAttribute('aria-level');
        const level = aria ? Number(aria) : Number(el.tagName.slice(1));
        return { level, text: (el.textContent ?? '').trim().slice(0, 60) };
      });
  });
}

async function unnamedInteractiveElements(page: Page): Promise<string[]> {
  const cdp = await page.context().newCDPSession(page);
  try {
    await cdp.send('DOM.getDocument', { depth: 0 });
    const { nodes } = await cdp.send('Accessibility.getFullAXTree');
    const unnamed = nodes.filter((node) => {
      const role = String(node.role?.value ?? '');
      const name = String(node.name?.value ?? '').trim();
      return !node.ignored && INTERACTIVE_ROLES.has(role) && name === '';
    });
    const out: string[] = [];
    for (const node of unnamed.slice(0, 15)) {
      let html = '';
      if (node.backendDOMNodeId !== undefined) {
        try {
          const { object } = await cdp.send('DOM.resolveNode', {
            backendNodeId: node.backendDOMNodeId,
          });
          if (object.objectId) {
            const { result } = await cdp.send('Runtime.callFunctionOn', {
              objectId: object.objectId,
              functionDeclaration:
                'function () { return this.outerHTML ? this.outerHTML.slice(0, 160) : String(this.nodeName); }',
              returnByValue: true,
            });
            html = String(result.value ?? '');
          }
        } catch {
          html = '(node detached)';
        }
      }
      out.push(`${String(node.role?.value)} ${html}`);
    }
    return out;
  } finally {
    await cdp.detach();
  }
}

test.describe('structure', () => {
  for (const target of ALL_PAGES) {
    test(`${target.label} lang, headings and accessible names`, async ({
      page,
      guard,
      browserName,
    }) => {
      await openPage(page, target, guard);

      const lang = await page.evaluate(() => document.documentElement.lang);
      expect(lang, '<html lang> is a language tag').toMatch(/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/);

      const list = await headings(page);
      const h1s = list.filter((h) => h.level === 1);
      expect(
        h1s.map((h) => h.text),
        'exactly one <h1> per page',
      ).toHaveLength(1);

      const skips: string[] = [];
      let previous = 1;
      for (const heading of list) {
        if (heading.level > previous + 1) {
          skips.push(`h${previous} → h${heading.level} "${heading.text}"`);
        }
        previous = heading.level;
      }
      expect(skips, 'heading levels must not skip').toEqual([]);

      if (browserName === 'chromium') {
        expect(
          await unnamedInteractiveElements(page),
          'interactive elements without an accessible name',
        ).toEqual([]);
      }
    });

    test(`${target.label} respects prefers-reduced-motion`, async ({ page, guard }) => {
      await page.addInitScript(() => {
        const original = window.requestAnimationFrame.bind(window);
        const counter = window as unknown as { __qaFrames: number };
        counter.__qaFrames = 0;
        window.requestAnimationFrame = (callback) => {
          counter.__qaFrames += 1;
          return original(callback);
        };
      });
      await openPage(page, target, guard);
      expect(
        await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches),
      ).toBe(true);
      await scrollThrough(page);
      await page.waitForTimeout(500);

      const moving = await page.evaluate((maxMs) => {
        return document
          .getAnimations()
          .filter((animation) => animation.playState === 'running')
          .map((animation) => {
            const timing = animation.effect?.getComputedTiming();
            const duration = Number(timing?.duration ?? 0);
            const target = (animation.effect as KeyframeEffect | null)?.target ?? null;
            const name =
              (animation as CSSAnimation).animationName ??
              (animation as CSSTransition).transitionProperty ??
              animation.id;
            const where = target
              ? `${target.tagName.toLowerCase()}${target.id ? `#${target.id}` : ''}.${(target.getAttribute('class') ?? '').split(/\s+/).slice(0, 3).join('.')}`
              : '(no target)';
            return {
              name: `${animation.constructor.name} ${name}`,
              duration,
              iterations: timing?.iterations,
              where,
            };
          })
          .filter((a) => a.duration > maxMs)
          .map((a) => `${a.name} ${a.duration}ms ×${a.iterations} on ${a.where}`);
      }, MAX_REDUCED_MOTION_MS);
      expect(moving, 'animations still running with prefers-reduced-motion: reduce').toEqual([]);

      const frames = await page.evaluate(async () => {
        const counter = window as unknown as { __qaFrames: number };
        const start = counter.__qaFrames;
        await new Promise((resolve) => setTimeout(resolve, 1000));
        return counter.__qaFrames - start;
      });
      expect(
        frames,
        'requestAnimationFrame callbacks during one idle second (a running JS/canvas animation loop)',
      ).toBeLessThanOrEqual(MAX_IDLE_FRAMES_PER_SECOND);
    });
  }
});
