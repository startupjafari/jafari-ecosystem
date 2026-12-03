import { prefersReducedMotion } from '@jafari/animations';
import { cn } from '@jafari/design-system';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/*
 * A realistic session on a sample server (web-01.example.com, Ubuntu 24.04):
 * ordinary commands with standard output. The prerendered HTML is the final
 * state. After hydration, if motion is allowed and the window is on screen
 * right after load, the last command is typed again and its output printed —
 * every line keeps its box the whole time, so nothing shifts.
 */

type Tone = 'plain' | 'dim' | 'ok' | 'user' | 'path' | 'bold';

const TONE: Record<Tone, string> = {
  plain: '',
  dim: 'text-fg-tertiary',
  ok: 'text-success-text',
  user: 'font-semibold text-(color:--jf-syntax-string)',
  path: 'font-semibold text-(color:--jf-syntax-function)',
  bold: 'font-semibold text-fg',
};

type Seg = string | [Tone, string];

interface Block {
  /** Command typed at the prompt; null for the login banner. */
  cmd: string | null;
  out: Seg[][];
  /** Hidden on phones, where the terminal is narrow. */
  wideOnly?: boolean;
}

const BLOCKS: readonly Block[] = [
  {
    cmd: null,
    wideOnly: true,
    out: [
      ['Welcome to Ubuntu 24.04.1 LTS (GNU/Linux 6.8.0-49-generic x86_64)'],
      [''],
      [['dim', 'Last login: Thu Dec  3 13:58:02 2026 from 198.51.100.24']],
    ],
  },
  {
    cmd: 'systemctl status nginx --no-pager',
    wideOnly: true,
    out: [
      [['ok', '●'], ' nginx.service - A high performance web server and a reverse proxy server'],
      ['     Loaded: loaded (/usr/lib/systemd/system/nginx.service; enabled; preset: enabled)'],
      [
        '     Active: ',
        ['ok', 'active (running)'],
        ' since Fri 2026-11-20 10:21:04 UTC; 1 week 6 days ago',
      ],
      ['       Docs: man:nginx(8)'],
      ['   Main PID: 1184 (nginx)'],
      ['      Tasks: 3 (limit: 4557)'],
      ['     Memory: 7.9M (peak: 9.4M)'],
      ['        CPU: 1min 12.402s'],
      ['     CGroup: /system.slice/nginx.service'],
      [
        [
          'dim',
          '             ├─1184 "nginx: master process /usr/sbin/nginx -g daemon on; master_process on;"',
        ],
      ],
      [['dim', '             ├─1185 "nginx: worker process"']],
      [['dim', '             └─1186 "nginx: worker process"']],
    ],
  },
  {
    cmd: 'df -h /',
    out: [
      ['Filesystem      Size  Used Avail Use% Mounted on'],
      ['/dev/sda1        79G   57G   18G  76% /'],
    ],
  },
  {
    cmd: 'uptime',
    out: [[' 14:02:17 up 23 days,  3:41,  1 user,  load average: 0.42, 0.38, 0.31']],
  },
];

const LAST = BLOCKS[BLOCKS.length - 1]!;
const LAST_CMD = LAST.cmd ?? '';

/** Keystroke gaps (ms), deterministic, a little uneven like a person typing. */
const GAPS = [96, 74, 118, 82, 104, 88, 126, 79];

interface Phase {
  /** Characters of the last command shown. */
  typed: number;
  /** Output of the last command and the next prompt printed. */
  printed: boolean;
}

const FINAL: Phase = { typed: LAST_CMD.length, printed: true };

function Prompt() {
  return (
    <>
      <span className={TONE.user}>deploy@web-01</span>
      <span>:</span>
      <span className={TONE.path}>~</span>
      <span>$ </span>
    </>
  );
}

function Cursor({ blink }: { blink: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-block h-[1.25em] w-[0.62em] translate-y-[0.2em] bg-accent',
        blink && 'term-cursor',
      )}
    />
  );
}

function Line({ children, className }: { children?: ReactNode; className?: string }) {
  return <div className={cn('min-h-[1.5em]', className)}>{children}</div>;
}

function Segs({ segs }: { segs: Seg[] }) {
  return (
    <>
      {segs.map((seg, i) =>
        typeof seg === 'string' ? (
          <span key={i}>{seg}</span>
        ) : (
          <span key={i} className={TONE[seg[0]]}>
            {seg[1]}
          </span>
        ),
      )}
    </>
  );
}

export function TerminalSession({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>(FINAL);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;
    // Only right after load, and only if the window can be seen: a late
    // hydration or a deep link must never make visible text disappear.
    if (performance.now() > 3500) return;
    const box = el.getBoundingClientRect();
    if (box.bottom <= 0 || box.top >= window.innerHeight) return;

    const timers: number[] = [];
    const at = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));
    at(0, () => setPhase({ typed: 0, printed: false }));
    let t = 700;
    for (let i = 1; i <= LAST_CMD.length; i += 1) {
      t += GAPS[i % GAPS.length]!;
      const typed = i;
      at(t, () => setPhase({ typed, printed: false }));
    }
    at(t + 420, () => setPhase(FINAL));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        'overflow-hidden font-mono text-[11.5px] leading-[1.5] whitespace-pre text-(color:--jf-syntax-plain) sm:text-[12.5px]',
        className,
      )}
    >
      {BLOCKS.map((block, b) => {
        const last = b === BLOCKS.length - 1;
        const hidden = last && !phase.printed;
        return (
          <div key={b} className={cn(block.wideOnly && 'hidden sm:block')}>
            {block.cmd !== null ? (
              <Line>
                <Prompt />
                {last ? (
                  <>
                    {LAST_CMD.slice(0, phase.typed)}
                    {phase.printed ? null : <Cursor blink={false} />}
                  </>
                ) : (
                  block.cmd
                )}
              </Line>
            ) : null}
            {block.out.map((segs, i) => (
              <Line key={i} className={cn(hidden && 'invisible')}>
                <Segs segs={segs} />
              </Line>
            ))}
          </div>
        );
      })}
      <Line className={cn(!phase.printed && 'invisible')}>
        <Prompt />
        {phase.printed ? <Cursor blink /> : null}
      </Line>
    </div>
  );
}
