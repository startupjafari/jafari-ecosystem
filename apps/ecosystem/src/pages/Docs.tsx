import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Copy as CopyIcon,
  ExternalLink,
  Globe2,
  Pause,
  Play,
} from 'lucide-react';
import { MARKS } from '../../../../packages/icons/src/geometry';
import { meta, type Copy } from '../content';
import { href, ids, type Locale, type ProductId } from '../routing';
import { Mark } from '../Logo';
import { Code, Section } from '../components';
import { external } from '../layout/Accent';
import { editorial, type EditorialCopy } from '../copy/editorial';
import { docs, type DocsCopy } from '../copy/docs';
import { prefersReducedMotion, useInView, useReducedMotion } from '../motion';
import { NewTab, PageHero, name, pad } from './Editorial';

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/* ---- First-run console ---------------------------------------------------------------------- */

/** Milliseconds before the character at `index` of `command` is typed. Deterministic. */
function typingDelay(command: string, index: number): number {
  if (index === 0) return 420;
  if (command[index - 1] === '\n') return 320;
  return 18 + ((index * 7) % 5) * 7;
}
/** How long a finished command stays before the console moves on (autoplay only). */
const DWELL = 3200;

/** One command as shell lines: `$` prompt, the command word and flags tinted. */
function Run({
  command,
  typed: count,
  ghost,
}: {
  command: string;
  typed: number;
  ghost?: boolean;
}) {
  const lines = command.split('\n');
  const typed = ghost ? command.length : count;
  const done = typed >= command.length;
  // Offset of every line in the command (each line is followed by one newline).
  const starts = lines.map((_, i) =>
    lines.slice(0, i).reduce((sum, line) => sum + line.length + 1, 0),
  );
  const shown = lines.map((line, i) =>
    typed >= starts[i]! ? line.slice(0, Math.max(0, typed - starts[i]!)) : null,
  );
  const caretLine = shown.findLastIndex((text) => text !== null);
  // A new caret element per character: a moved element would count as a layout shift.
  const caret = <i className="docs-caret" key={typed} />;
  return (
    <pre className={ghost ? 'docs-run docs-run-ghost' : 'docs-run docs-run-live'}>
      <code>
        {shown.map((text, i) =>
          text === null ? null : (
            <span className="docs-run-line" key={i}>
              <span className="docs-run-prompt">$</span>
              <span className="docs-run-text">
                {text.split(/(\s+)/).map((token, j) => (
                  <span
                    key={j}
                    className={
                      j === 0 && token ? 'tok-cmd' : token.startsWith('-') ? 'tok-flag' : undefined
                    }
                  >
                    {token}
                  </span>
                ))}
                {!ghost && !done && i === caretLine && caret}
              </span>
            </span>
          ),
        )}
        {(ghost || done) && (
          <span className="docs-run-line docs-run-ready">
            <span className="docs-run-prompt">$</span>
            <span className="docs-run-text">{caret}</span>
          </span>
        )}
      </code>
    </pre>
  );
}

/**
 * The hero console: a product switcher (tabs) and the real quick-start command of the chosen
 * product, typed out with a caret. The server HTML shows the first command in full; reduced motion
 * shows every command at once. It switches products by itself until the visitor interacts with it,
 * and only while it is on screen.
 */
function FirstRun({
  active,
  onSelect,
  winRef,
  t,
  c,
  d,
}: {
  active: ProductId;
  onSelect: (id: ProductId) => void;
  winRef: RefObject<HTMLDivElement | null>;
  t: Copy;
  c: EditorialCopy;
  d: DocsCopy;
}) {
  const reduced = useReducedMotion();
  const inView = useInView(winRef, { once: false, rootMargin: '0px' });
  const command = meta[active].command;
  const [count, setCount] = useState<number>(command.length);
  const [auto, setAuto] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [copied, setCopied] = useState<'idle' | 'ok' | 'error'>('idle');
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = ids.indexOf(active);
  const typed = reduced ? command.length : Math.min(count, command.length);
  const done = typed >= command.length;

  // On a visible console, type the first command from the start (a CSS hold covers the server
  // text until then). Off-screen, the full command stays until autoplay moves on.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const r = winRef.current?.getBoundingClientRect();
    if (!r || r.top >= innerHeight || r.bottom <= 0) return;
    const id = requestAnimationFrame(() => setCount(0));
    return () => cancelAnimationFrame(id);
  }, [winRef]);

  // Typing: one character per tick, only while on screen.
  useEffect(() => {
    if (done || reduced || !inView) return;
    const id = setTimeout(() => setCount((n) => n + 1), typingDelay(command, count));
    return () => clearTimeout(id);
  }, [command, count, done, reduced, inView]);

  // Autoplay: after a pause, the next product. Never under reduced motion, off-screen or hovered.
  useEffect(() => {
    if (!auto || !done || reduced || !inView || hovered) return;
    const id = setTimeout(() => {
      setCount(0);
      onSelect(ids[(index + 1) % ids.length]!);
    }, DWELL);
    return () => clearTimeout(id);
  }, [auto, done, reduced, inView, hovered, index, onSelect]);

  useEffect(() => {
    if (copied === 'idle') return;
    const id = setTimeout(() => setCopied('idle'), 3000);
    return () => clearTimeout(id);
  }, [copied]);

  const choose = (id: ProductId) => {
    setAuto(false);
    setCopied('idle');
    if (id !== active) {
      setCount(0);
      onSelect(id);
    }
    setAnnouncement(`${d.shown(`JAFARI ${name(id)}`)}: ${meta[id].command.split('\n').join('; ')}`);
  };
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = ids.length - 1;
    const next =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? index === last
          ? 0
          : index + 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? index === 0
            ? last
            : index - 1
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? last
              : null;
    if (next === null) return;
    e.preventDefault();
    choose(ids[next]!);
    tabs.current[next]?.focus();
  };
  // Any use of the console (except the autoplay toggle itself) stops autoplay for good.
  const stop = (e: PointerEvent | FocusEvent | KeyboardEvent) => {
    if (!(e.target as Element).closest?.('[data-autoplay]')) setAuto(false);
  };

  return (
    <div className="docs-console" data-product={active}>
      <div className="docs-console-aura" aria-hidden="true">
        {ids.map((id) => (
          <i key={id} data-product={id} data-active={id === active || undefined} />
        ))}
      </div>
      <div
        ref={winRef}
        className="docs-console-window"
        role="region"
        aria-label={d.console}
        data-loop
        data-spotlight
        data-typing={!done || undefined}
        onPointerDown={stop}
        onFocus={stop}
        onKeyDown={stop}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <div className="docs-console-bar">
          <span className="docs-console-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="docs-console-title">
            <Mark product={active} size={15} />
            <span>JAFARI {name(active)}</span>
          </span>
          <button
            type="button"
            className="docs-console-copy"
            data-state={copied}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(command);
                setCopied('ok');
              } catch {
                setCopied('error');
              }
            }}
          >
            {copied === 'ok' ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <CopyIcon size={14} aria-hidden="true" />
            )}
            <span className="docs-console-copy-text">
              {copied === 'ok' ? t.ui.copied : t.ui.copy}
            </span>
          </button>
        </div>
        <div
          className="docs-console-tabs"
          role="tablist"
          aria-label={d.switcher}
          style={vars({ '--i': index })}
        >
          <span className="docs-console-pill" aria-hidden="true" />
          {ids.map((id, i) => (
            <button
              key={id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`docs-console-tab-${id}`}
              aria-selected={id === active}
              aria-controls="docs-console-panel"
              tabIndex={id === active ? 0 : -1}
              data-product={id}
              onClick={() => choose(id)}
              onKeyDown={onTabKey}
            >
              <Mark product={id} size={15} />
              <span>{name(id)}</span>
            </button>
          ))}
        </div>
        <div
          className="docs-console-body"
          role="tabpanel"
          id="docs-console-panel"
          aria-labelledby={`docs-console-tab-${active}`}
        >
          <p className="sr-only">{command}</p>
          {/* Every command is laid out invisibly in the same cell, so typing never moves anything. */}
          <div className="docs-run-stack" aria-hidden="true">
            {ids.map((id) => (
              <Run key={id} command={meta[id].command} typed={0} ghost />
            ))}
            <Run command={command} typed={typed} />
          </div>
        </div>
        <div className="docs-console-foot">
          <span className="docs-console-label">{c.docs.quickStart}</span>
          <span className="docs-console-meta mono">
            v{meta[active].version}
            <span className="docs-console-tech"> · {meta[active].tech}</span>
          </span>
          {!reduced && (
            <button
              type="button"
              className="docs-console-auto"
              data-autoplay
              aria-label={auto ? d.pause : d.play}
              title={auto ? d.pause : d.play}
              onClick={() => setAuto((on) => !on)}
            >
              {auto ? (
                <Pause size={13} aria-hidden="true" />
              ) : (
                <Play size={13} aria-hidden="true" />
              )}
            </button>
          )}
        </div>
        <p className="sr-only" role="status">
          {copied === 'ok' ? t.ui.copied : copied === 'error' ? t.ui.copyFailed : announcement}
        </p>
        {copied === 'error' && (
          <p className="docs-console-error" aria-hidden="true">
            {t.ui.copyFailed}
          </p>
        )}
      </div>
    </div>
  );
}

/* ---- Hero beams ------------------------------------------------------------------------------ */

type Point = [number, number];
/** An orthogonal route through `points` with rounded corners. */
function route(points: Point[], radius = 12): string {
  const pts = points.filter(
    (p, i) => i === 0 || Math.hypot(p[0] - points[i - 1]![0], p[1] - points[i - 1]![1]) > 0.5,
  );
  const f = (n: number) => Math.round(n * 10) / 10;
  let d = `M${f(pts[0]![0])} ${f(pts[0]![1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i - 1]!;
    const [x1, y1] = pts[i]!;
    const [x2, y2] = pts[i + 1]!;
    const l1 = Math.hypot(x1 - x0, y1 - y0);
    const l2 = Math.hypot(x2 - x1, y2 - y1);
    const r = Math.min(radius, l1 / 2, l2 / 2);
    const ax = x1 - ((x1 - x0) / l1) * r;
    const ay = y1 - ((y1 - y0) / l1) * r;
    const bx = x1 + ((x2 - x1) / l2) * r;
    const by = y1 + ((y2 - y1) / l2) * r;
    d += ` L${f(ax)} ${f(ay)} Q${f(x1)} ${f(y1)} ${f(bx)} ${f(by)}`;
  }
  const end = pts[pts.length - 1]!;
  return `${d} L${f(end[0])} ${f(end[1])}`;
}

interface Geometry {
  width: number;
  height: number;
  routes: { id: ProductId; d: string; port: Point }[];
}

/**
 * Decorative layer behind the hero: the construction grid and one data route from every product
 * chip to the console, measured from the real layout (so it follows wrapping and every locale).
 * Not in the server HTML; nothing depends on it.
 */
function HeroBeams({
  active,
  jumpRef,
  winRef,
}: {
  active: ProductId;
  jumpRef: RefObject<HTMLElement | null>;
  winRef: RefObject<HTMLDivElement | null>;
}) {
  const artRef = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<Geometry | null>(null);
  useEffect(() => {
    const art = artRef.current;
    const nav = jumpRef.current;
    const win = winRef.current;
    if (!art || !nav || !win || typeof ResizeObserver === 'undefined') return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const a = art.getBoundingClientRect();
      const w = win.getBoundingClientRect();
      const chips = [...nav.querySelectorAll('a')].map((el) => el.getBoundingClientRect());
      const rows = new Set(chips.map((r) => Math.round(r.top)));
      // Only when all chips sit in one row and the console is laid out.
      if (chips.length !== ids.length || rows.size !== 1 || !w.width || innerWidth < 700) {
        setGeo(null);
        return;
      }
      const x = (n: number) => n - a.left;
      const y = (n: number) => n - a.top;
      const chipBottom = Math.max(...chips.map((r) => r.bottom));
      const side = w.left > Math.max(...chips.map((r) => r.right)) + 16;
      const routes = chips.map((r, i) => {
        const sx = x(r.left + r.width / 2);
        const sy = y(r.bottom);
        if (side) {
          // Every chip drops into one shared trunk below the row; the trunk runs to the console
          // and enters its left edge (or its bottom edge when the console ends above the trunk).
          const bus = y(chipBottom) + 26;
          const left = x(w.left);
          if (bus <= y(w.bottom) - 28) {
            const port: Point = [left, bus];
            return { id: ids[i]!, d: route([[sx, sy], [sx, bus], port], 14), port };
          }
          const px = left + 64;
          const port: Point = [px, y(w.bottom)];
          return { id: ids[i]!, d: route([[sx, sy], [sx, bus], [px, bus], port], 14), port };
        }
        // Stacked: straight down into the top edge of the console.
        const px = Math.min(Math.max(sx, x(w.left) + 24), x(w.right) - 24);
        const mid = (y(chipBottom) + y(w.top)) / 2;
        const port: Point = [px, y(w.top)];
        return { id: ids[i]!, d: route([[sx, sy], [sx, mid], [px, mid], port]), port };
      });
      setGeo({ width: a.width, height: a.height, routes });
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    const ro = new ResizeObserver(schedule);
    ro.observe(art);
    ro.observe(nav);
    ro.observe(win);
    document.fonts?.ready.then(schedule);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [jumpRef, winRef]);

  return (
    <div className="docs-hero-art" ref={artRef} aria-hidden="true">
      <div className="docs-hero-grid grid-texture" />
      {geo && (
        <svg
          className="docs-beams"
          width={geo.width}
          height={geo.height}
          viewBox={`0 0 ${geo.width} ${geo.height}`}
          focusable="false"
          data-loop
        >
          {[...geo.routes]
            .sort((a, b) => Number(a.id === active) - Number(b.id === active))
            .map(({ id, d, port }) => (
              <g
                key={id}
                className="docs-route"
                data-product={id}
                data-active={id === active || undefined}
                style={vars({ '--beam-delay': `${ids.indexOf(id) * 0.9}s` })}
              >
                <path className="docs-route-line" d={d} />
                <path className="beam" d={d} pathLength={100} />
                <circle className="docs-route-port" cx={port[0]} cy={port[1]} r={3} />
              </g>
            ))}
        </svg>
      )}
    </div>
  );
}

/* ---- Documentation cards --------------------------------------------------------------------- */

/** The product mark, large and cropped by the card edge, with its module lit. */
function CardArt({ id }: { id: ProductId }) {
  const m = MARKS[id];
  return (
    <div className="docs-card-art" aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false">
        <defs>
          <linearGradient id={`docs-art-${id}`} x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" className="docs-card-art-stop" />
            <stop offset="1" className="docs-card-art-stop" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          className="docs-card-art-shape"
          d={m.path}
          fillRule="evenodd"
          fill={`url(#docs-art-${id})`}
        />
        <path className="docs-card-art-module" d={m.module} />
      </svg>
    </div>
  );
}

function DocsCard({
  id,
  locale,
  t,
  c,
}: {
  id: ProductId;
  locale: Locale;
  t: Copy;
  c: EditorialCopy;
}) {
  const note = c.docs.notes[id];
  const upstream: [string, string][] = [
    [t.docs.first, meta[id].repo + '#readme'],
    [t.docs.api, meta[id].docs],
    [t.docs.troubleshoot, meta[id].repo + '/issues'],
  ];
  return (
    <article
      id={`docs-${id}`}
      className={`docs-card docs-card-${id}`}
      data-product={id}
      data-spotlight
    >
      <span className="docs-card-glow" aria-hidden="true" />
      <CardArt id={id} />
      <div className="docs-card-inner">
        <header className="docs-card-head">
          <span className="docs-card-mark">
            <Mark product={id} size={24} />
          </span>
          <h3>JAFARI {name(id)}</h3>
          <span className="docs-card-release">
            <span className="stage-pill">{t.products[id].stage}</span>
            <span className="mono">v{meta[id].version}</span>
          </span>
        </header>
        <p className="docs-card-summary">{t.products[id].summary}</p>
        {note && <p className="docs-card-note">{note}</p>}
        <div className="docs-quick">
          <p className="docs-quick-label">{c.docs.quickStart}</p>
          <Code code={meta[id].command} t={t} />
        </div>
        <ul className="docs-links">
          <li>
            <a href={href(locale, `products/${id}`) + '#get-started'}>
              <Code2 size={17} aria-hidden="true" />
              <span>
                {t.docs.install}
                <small>{c.docs.overview}</small>
              </span>
              <ArrowRight className="docs-link-icon" size={16} aria-hidden="true" />
            </a>
          </li>
          {upstream.map(([label, url]) => (
            <li key={label}>
              <a href={url} {...external}>
                <ExternalLink size={16} aria-hidden="true" />
                <span>
                  {label}
                  <small>{t.docs.external}</small>
                </span>
                <ArrowUpRight className="docs-link-icon" size={16} aria-hidden="true" />
                <NewTab c={c} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

/* ---- Page ------------------------------------------------------------------------------------ */

export function Docs({ locale, t }: { locale: Locale; t: Copy }) {
  const c = editorial[locale];
  const d = docs[locale];
  const [active, setActive] = useState<ProductId>(ids[0]!);
  const jumpRef = useRef<HTMLElement>(null);
  const winRef = useRef<HTMLDivElement>(null);
  const path = [t.docs.install, t.docs.first, t.docs.api, t.docs.troubleshoot];
  return (
    <div className="editorial docs-page">
      <PageHero
        className="docs-hero"
        eyebrow={t.nav.docs}
        title={t.docs.title}
        lead={t.docs.lead}
        art={<HeroBeams active={active} jumpRef={jumpRef} winRef={winRef} />}
      >
        <nav className="docs-jump" ref={jumpRef} aria-label={c.docs.jump}>
          {ids.map((id) => (
            <a
              key={id}
              href={`#docs-${id}`}
              data-product={id}
              data-active={id === active || undefined}
            >
              <Mark product={id} size={18} />
              {name(id)}
            </a>
          ))}
        </nav>
        <FirstRun active={active} onSelect={setActive} winRef={winRef} t={t} c={c} d={d} />
      </PageHero>

      <Section eyebrow={c.docs.eyebrow} title={t.docs.choose} className="docs-hub">
        <div className="docs-intro">
          <p className="docs-note" data-reveal>
            <Globe2 size={18} aria-hidden="true" />
            <span>{t.docs.sourceLanguage}</span>
          </p>
          <ol className="docs-path" aria-label={d.path} data-reveal-stagger>
            {path.map((label, i) => (
              <li key={label}>
                <span className="docs-path-node">
                  <span className="num-badge">{pad(i + 1)}</span>
                </span>
                <span className="docs-path-label">{label}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="docs-bento" data-reveal-stagger>
          {ids.map((id) => (
            <DocsCard key={id} id={id} locale={locale} t={t} c={c} />
          ))}
        </div>
      </Section>
    </div>
  );
}
