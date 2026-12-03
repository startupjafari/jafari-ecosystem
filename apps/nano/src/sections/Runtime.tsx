import { Section } from '@jafari/design-system';
import { Boxes, CircleX, MemoryStick, Plug, Server, ShieldCheck, type Icon } from '@jafari/icons';

const POINTS: readonly { icon: Icon; title: string; body: string }[] = [
  {
    icon: Server,
    title: 'Supervised llama-server',
    body: 'The official llama.cpp CPU build b12859, pinned, runs as a supervised child process. You download it once; nothing is fetched automatically.',
  },
  {
    icon: MemoryStick,
    title: 'Admitted by RAM budget',
    body: 'Before a model loads, its footprint is checked against the device budget. A load that does not fit is refused before the process starts.',
  },
  {
    icon: CircleX,
    title: 'Cancellation',
    body: 'Ctrl-C in chat cancels the answer. Closing an HTTP connection cancels the generation behind it.',
  },
  {
    icon: Boxes,
    title: 'One daemon per data directory',
    body: 'Models load once and are shared by the CLI, the API and the desktop client.',
  },
  {
    icon: ShieldCheck,
    title: 'Registry with checks',
    body: 'Registered models carry their sha256; the GGUF metadata is read by Nano itself.',
  },
  {
    icon: Plug,
    title: 'OpenAI-compatible backend',
    body: 'An external OpenAI-compatible backend can be configured instead. It is off by default.',
  },
];

const MODES = [
  { name: 'Fast', cap: 0, body: 'The first plan answers. No escalation.' },
  { name: 'Standard', cap: 1, body: 'At most one escalation to a stronger path.' },
  { name: 'Deep', cap: 2, body: 'At most two escalations.' },
] as const;

export function Runtime() {
  return (
    <Section
      id="runtime"
      eyebrow="Runtime"
      title="A supervised llama.cpp, admitted by budget"
      description="Models run in llama.cpp, managed by Nano: started, watched, cancelled and refused when they would not fit."
    >
      <div className="flex flex-col gap-12">
        <ul className="grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {POINTS.map((point) => (
            <li key={point.title} className="flex flex-col gap-2 border-t border-border pt-5">
              <point.icon aria-hidden="true" className="size-5 text-accent-text" />
              <h3 className="text-base font-semibold text-fg">{point.title}</h3>
              <p className="text-small text-fg-secondary">{point.body}</p>
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-4">
          <div className="flex max-w-2xl flex-col gap-1.5">
            <h3 className="text-h3 text-fg">Three modes, capped escalation</h3>
            <p className="text-small text-fg-secondary">
              A mode sets how much the engine may spend on one request. Each escalation is one more
              attempt on a stronger path, and the cap is fixed per mode.
            </p>
          </div>
          <ol className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {MODES.map((mode) => (
              <li
                key={mode.name}
                className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-edge light:shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-sm font-medium text-fg">{mode.name.toLowerCase()}</p>
                  <p className="flex items-center gap-2 text-caption text-fg-secondary">
                    <span className="flex gap-1" aria-hidden="true">
                      {[0, 1].map((slot) => (
                        <span
                          key={slot}
                          className={
                            slot < mode.cap
                              ? 'size-2.5 rounded-[2px] bg-accent'
                              : 'size-2.5 rounded-[2px] border border-border-strong'
                          }
                        />
                      ))}
                    </span>
                    <span className="tnum">
                      {mode.cap} {mode.cap === 1 ? 'escalation' : 'escalations'}
                    </span>
                  </p>
                </div>
                <p className="text-small text-fg-secondary">{mode.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Section>
  );
}
