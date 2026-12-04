import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { hydrateRoot } from 'react-dom/client';
import { Demo, MiniGraphic, formatNumber, sampleData } from './demos';
import { copy } from './content';
import { demosCopy } from './copy/demos';
import { locales } from './routing';

afterEach(() => vi.useRealTimers());

describe('demo copy', () => {
  it('has every demo string in every locale', () => {
    const keys = Object.keys(demosCopy.en).sort();
    for (const locale of locales) {
      expect(Object.keys(demosCopy[locale]).sort()).toEqual(keys);
      for (const value of Object.values(demosCopy[locale]))
        if (typeof value === 'string') expect(value.trim()).not.toBe('');
    }
    expect(demosCopy.kz.notApplicable).not.toBe(demosCopy.ru.notApplicable);
  });
});

describe('number formatting', () => {
  it('is deterministic per locale (no runtime ICU differences between server and browser)', () => {
    expect(formatNumber(1211, 'en')).toBe('1,211');
    expect(formatNumber(1211, 'ru')).toBe('1\u00a0211');
    expect(formatNumber(1211, 'kz')).toBe('1\u00a0211');
    expect(formatNumber(2.31, 'kz', 2)).toBe('2,31');
    expect(formatNumber(416.5, 'en', 2)).toBe('416.5');
    expect(formatNumber(416.5, 'ru', 2)).toBe('416,5');
    expect(formatNumber(2, 'en', 2)).toBe('2');
    expect(formatNumber(-1234567.25, 'en', 2)).toBe('-1,234,567.25');
  });

  it('hydrates every demo in every locale without mismatches', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const locale of locales)
      for (const product of ['charts', 'storage', 'nano', 'terminal'] as const) {
        const el = document.createElement('div');
        el.innerHTML = renderToString(<Demo product={product} t={copy[locale]} locale={locale} />);
        document.body.append(el);
        const recoverable: unknown[] = [];
        let root: ReturnType<typeof hydrateRoot> | undefined;
        await act(async () => {
          root = hydrateRoot(el, <Demo product={product} t={copy[locale]} locale={locale} />, {
            onRecoverableError: (e) => recoverable.push(e),
          });
        });
        expect(recoverable, `${locale} ${product}`).toEqual([]);
        act(() => root!.unmount());
        el.remove();
      }
    expect(errors).not.toHaveBeenCalled();
  });
});

describe('mini graphics', () => {
  it('are decorative loops that pause off-screen', () => {
    for (const product of ['charts', 'storage', 'nano', 'terminal'] as const) {
      const { container, unmount } = render(<MiniGraphic product={product} />);
      const root = container.firstElementChild!;
      expect(root).toHaveAttribute('aria-hidden', 'true');
      expect(root).toHaveAttribute('data-loop');
      expect(root).toHaveClass(`mini-${product}`);
      unmount();
    }
  });
});

describe('charts demo', () => {
  it('keeps the original sample dataset as the server state', () => {
    const data = sampleData(12, 0);
    expect(data).toHaveLength(12);
    expect(data[0]).toEqual({ point: '1', value: 60 });
    expect(data.reduce((s, d) => s + d.value, 0)).toBe(1211);
    expect(sampleData(12, 3)).not.toEqual(data);
    expect(sampleData(12, 3)).toEqual(sampleData(12, 3));
  });

  it('renders a complete static state on the server (controls, preview, data table)', () => {
    const t = copy.en;
    const html = renderToString(<Demo product="charts" t={t} locale="en" />);
    expect(html).toContain('class="chart-preview"');
    expect(html).toContain('role="radiogroup"');
    expect(html).toContain('1,211');
    expect(html).toContain(t.demos.data);
    expect(html).not.toContain('chart-live');
  });

  it('switches the chart type with the keyboard and announces the result', () => {
    const t = copy.ru;
    const c = demosCopy.ru;
    const { container } = render(<Demo product="charts" t={t} locale="ru" />);
    const group = screen.getByRole('radiogroup', { name: c.chartType });
    const area = within(group).getByRole('radio', { name: t.demos.area });
    expect(area).toHaveAttribute('aria-checked', 'true');
    expect(area).toHaveAttribute('tabindex', '0');
    act(() => area.focus());
    fireEvent.keyDown(area, { key: 'ArrowRight' });
    const bar = within(group).getByRole('radio', { name: t.demos.bar });
    expect(bar).toHaveAttribute('aria-checked', 'true');
    expect(bar).toHaveFocus();
    expect(area).toHaveAttribute('tabindex', '-1');
    fireEvent.keyDown(bar, { key: 'Home' });
    expect(within(group).getByRole('radio', { name: t.demos.line })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(container.querySelector('p[role="status"]')).toHaveTextContent(t.demos.line);
    expect(screen.getByText(/type: 'line'/)).toBeInTheDocument();
  });

  it('adjusts the dataset: more points, new sample values, matching table and snippet', () => {
    const t = copy.en;
    const c = demosCopy.en;
    const { container } = render(<Demo product="charts" t={t} locale="en" />);
    const status = container.querySelector('p[role="status"]')!;
    expect(status).toHaveTextContent('12 points, total 1,211');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '20' } });
    expect(status).toHaveTextContent('20 points');
    const table = screen.getByRole('region', { name: t.demos.data });
    expect(within(table).getAllByRole('row')).toHaveLength(21);
    expect(screen.getByText(/\/\/ 20 points/)).toBeInTheDocument();
    const before = status.textContent;
    fireEvent.click(screen.getByRole('button', { name: c.shuffle }));
    expect(status.textContent).not.toBe(before);
    expect(status).toHaveTextContent('20 points');
  });
});

describe('storage demo', () => {
  it('accepts a dropped file, reads only its name and size, and stages the metadata', async () => {
    vi.useFakeTimers();
    const t = copy.en;
    const c = demosCopy.en;
    const { container } = render(<Demo product="storage" t={t} locale="en" />);
    const root = container.firstElementChild!;
    const file = new File(['x'.repeat(2048)], 'report.pdf', { type: 'application/pdf' });
    const read = vi.spyOn(file, 'arrayBuffer');
    fireEvent.drop(container.querySelector('.dropzone')!, { dataTransfer: { files: [file] } });
    expect(screen.getByText('report.pdf')).toBeInTheDocument();
    expect(screen.getByText('demo/report.pdf')).toBeInTheDocument();
    expect(read).not.toHaveBeenCalled();
    expect(screen.queryByText(c.metaBlocksValue(24))).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: t.demos.run }));
    await act(() => vi.advanceTimersByTimeAsync(760));
    expect(root).toHaveAttribute('data-split');
    expect(root).not.toHaveAttribute('data-hash');
    expect(screen.getByText(c.metaBlocksValue(24))).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(t.demos.stages[0]!);
    await act(() => vi.advanceTimersByTimeAsync(760));
    expect(screen.getByText(c.metaIntegrityValue)).toBeInTheDocument();
    for (let i = 0; i < 2; i++) await act(() => vi.advanceTimersByTimeAsync(760));
    expect(root).toHaveAttribute('data-verify');
    expect(screen.getByText('fsync + atomic rename')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(t.demos.done);
    expect(screen.getByText(c.illustration)).toBeInTheDocument();
  });
});

describe('nano demo', () => {
  it('marks skipped and unneeded stages and labels computed versus sample answers', async () => {
    vi.useFakeTimers();
    const t = copy.en;
    const c = demosCopy.en;
    render(<Demo product="nano" t={t} locale="en" />);
    fireEvent.click(screen.getByRole('button', { name: t.demos.runQuery }));
    for (let i = 0; i < 2; i++) await act(() => vi.advanceTimersByTimeAsync(460));
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('416.5');
    expect(status).toHaveTextContent(c.computed);
    expect(status).toHaveTextContent(`${t.demos.route}: ${t.demos.pipeline[1]}`);
    const stages = screen.getAllByRole('listitem');
    expect(stages[0]).toHaveAttribute('data-state', 'skipped');
    expect(stages[1]).toHaveAttribute('data-state', 'answer');
    expect(stages[4]).toHaveAttribute('data-state', 'unused');
    // arrow keys move between the examples
    const first = screen.getByRole('button', { name: t.demos.examples[0] });
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(screen.getByRole('button', { name: t.demos.examples[1] })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(status).toHaveTextContent('—');
    fireEvent.click(screen.getByRole('button', { name: t.demos.runQuery }));
    for (let i = 0; i < 4; i++) await act(() => vi.advanceTimersByTimeAsync(460));
    expect(status).toHaveTextContent(c.factAnswer);
    expect(status).toHaveTextContent(c.sampleText);
    expect(status).not.toHaveTextContent(c.computed);
  });
});

describe('terminal demo', () => {
  it('simulates a session with documented commands, keyboard tabs and a replay', () => {
    const t = copy.ru;
    const c = demosCopy.ru;
    const { container } = render(<Demo product="terminal" t={t} locale="ru" />);
    expect(screen.getByText('jafari connect demo')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(c.hostKey);
    const connect = screen.getByRole('button', { name: t.demos.terminalSteps[0] });
    fireEvent.keyDown(connect, { key: 'End' });
    const transfer = screen.getByRole('button', { name: t.demos.terminalSteps[3] });
    expect(transfer).toHaveAttribute('aria-pressed', 'true');
    expect(transfer).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent(c.transferQueue);
    const run = container.querySelector('.terminal-run');
    fireEvent.click(screen.getByRole('button', { name: t.demos.replay }));
    expect(container.querySelector('.terminal-run')).not.toBe(run);
    expect(screen.getByText(t.demos.terminalNote)).toBeInTheDocument();
  });
});
