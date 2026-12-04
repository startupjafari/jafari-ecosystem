import {
  lazy,
  Suspense,
  useId,
  useEffect,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from 'react';
import {
  Check,
  File,
  Play,
  RotateCcw,
  Server,
  ShieldCheck,
  Terminal as TerminalIcon,
} from 'lucide-react';
import type { Copy } from './content';
import { intlLocale, type Locale, type ProductId } from './routing';
import { Mark } from './Logo';
const Charts = lazy(() => import('./ChartDemo'));
export function MiniGraphic({ product }: { product: ProductId }) {
  const gradientId = useId();
  return (
    <div className={`mini-graphic mini-${product}`} aria-hidden="true">
      {product === 'charts' ? (
        <svg viewBox="0 0 400 130">
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".25" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 110L35 95 70 102 105 62 140 73 175 49 210 60 245 26 280 39 315 17 350 28 395 5V130H0Z"
            fill={`url(#${gradientId})`}
          />
          <path
            d="M0 110L35 95 70 102 105 62 140 73 175 49 210 60 245 26 280 39 315 17 350 28 395 5"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          />
        </svg>
      ) : product === 'storage' ? (
        <div className="mini-blocks">
          {Array.from({ length: 36 }, (_, i) => (
            <i key={i} style={{ opacity: 0.18 + (i % 5) * 0.15 }} />
          ))}
        </div>
      ) : product === 'nano' ? (
        <div className="mini-nodes">
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i} style={{ '--i': i } as CSSProperties}>
              <Mark product="nano" size={i === 2 ? 40 : 22} />
            </span>
          ))}
        </div>
      ) : (
        <pre>
          <span>$</span> jafari diagnose prod
          <br />
          <span>✓</span> dns <span>✓</span> tcp <span>✓</span> ssh
          <br />
          <span className="cursor-block" />
        </pre>
      )}
    </div>
  );
}
const subscribeClientReady = () => () => {};
const clientReady = () => true;
const serverReady = () => false;
export function Demo({ product, t, locale }: { product: ProductId; t: Copy; locale: Locale }) {
  const mounted = useSyncExternalStore(subscribeClientReady, clientReady, serverReady);
  if (product === 'charts')
    return mounted ? (
      <Suspense fallback={<MiniGraphic product="charts" />}>
        <Charts t={t} locale={locale} />
      </Suspense>
    ) : (
      <MiniGraphic product="charts" />
    );
  if (product === 'storage') return <StorageDemo t={t} locale={locale} />;
  if (product === 'nano') return <NanoDemo t={t} locale={locale} />;
  return <TerminalDemo t={t} locale={locale} />;
}
function StorageDemo({ t, locale }: { t: Copy; locale: Locale }) {
  const [file, setFile] = useState({ name: 'photo.jpg', size: 2.31 * 1024 * 1024 });
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => {
      setStep(step + 1);
      if (step + 1 >= 3) setRunning(false);
    }, 750);
    return () => clearTimeout(id);
  }, [running, step]);
  const number = new Intl.NumberFormat(intlLocale[locale], { maximumFractionDigits: 2 });
  return (
    <div className="storage-demo">
      <div className="object-head">
        <span className="demo-icon">
          <File size={22} />
        </span>
        <div>
          <span className="fine">{t.demos.localFile}</span>
          <strong className="file-name">{file.name}</strong>
        </div>
        <span className="mono subtle">{number.format(file.size / 1024 / 1024)} MiB</span>
      </div>
      <label className="file-picker">
        {t.demos.chooseFile}
        <input
          type="file"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) {
              setFile({ name: f.name, size: f.size });
              setRunning(false);
              setStep(-1);
            }
          }}
        />
      </label>
      <div className="object-blocks" aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => (
          <span
            key={i}
            className={step >= 0 ? 'active' : ''}
            style={{ transitionDelay: `${i * 12}ms` }}
          >
            {step >= 3 ? <Check size={13} /> : <span />}
          </span>
        ))}
      </div>
      <ol className="write-path">
        {t.demos.stages.map((label, i) => (
          <li key={label} className={step >= i ? 'active' : ''}>
            <span>{step >= i ? <Check size={16} /> : i + 1}</span>
            <small>{label}</small>
          </li>
        ))}
      </ol>
      <div className="demo-control">
        <button
          className="button"
          disabled={running}
          onClick={() => {
            setStep(-1);
            setRunning(true);
          }}
        >
          <Play size={15} />
          {running ? t.demos.busy : t.demos.run}
        </button>
        <button
          className="icon-button"
          aria-label={t.demos.reset}
          onClick={() => {
            setRunning(false);
            setStep(-1);
          }}
        >
          <RotateCcw size={18} />
        </button>
      </div>
      <p role="status" className="demo-status">
        {step >= 3 ? (
          <>
            <ShieldCheck size={16} />
            {t.demos.done}
          </>
        ) : running ? (
          t.demos.busy
        ) : (
          t.demos.idle
        )}
      </p>
      <p className="fine">{t.demos.fileNote}</p>
    </div>
  );
}
function NanoDemo({ t, locale }: { t: Copy; locale: Locale }) {
  const [example, setExample] = useState(0);
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);
  const target = [1, 3, 4][example]!;
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => {
      setStep(step + 1);
      if (step + 1 >= target) setRunning(false);
    }, 450);
    return () => clearTimeout(id);
  }, [running, step, target]);
  const answer =
    example === 0
      ? new Intl.NumberFormat(intlLocale[locale]).format((2450 * 17) / 100)
      : example === 1
        ? {
            en: 'A stored fact can answer without a model.',
            ru: 'Сохранённый факт позволяет ответить без модели.',
            kz: 'Сақталған дерек модельсіз жауап беруге мүмкіндік береді.',
          }[locale]
        : {
            en: 'A compact model would handle this request.',
            ru: 'Такой запрос можно передать компактной модели.',
            kz: 'Мұндай сұрауды ықшам модельге беруге болады.',
          }[locale];
  return (
    <div className="nano-demo">
      <div className="query-options" role="group" aria-label={t.demos.nanoTitle}>
        {t.demos.examples.map((label, i) => (
          <button
            key={label}
            className={example === i ? 'selected' : ''}
            aria-pressed={example === i}
            onClick={() => {
              setExample(i);
              setStep(-1);
              setRunning(false);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <ol className="nano-pipeline">
        {t.demos.pipeline.map((label, i) => (
          <li key={label} className={i === step ? 'current' : i < step ? 'passed' : ''}>
            <span className="pipeline-node">
              {i === target && step === target ? (
                <Check size={16} />
              ) : (
                <Mark product="nano" size={19} />
              )}
            </span>
            <span>{label}</span>
            <span className="mono pipeline-state">
              {i === step
                ? step === target
                  ? t.demos.complete
                  : t.demos.busy
                : i < step
                  ? '✓'
                  : ''}
            </span>
          </li>
        ))}
      </ol>
      <div className="result-box" role="status">
        <span className="fine">{t.demos.answer}</span>
        <strong>{step >= target ? answer : '—'}</strong>
      </div>
      <button
        className="button"
        disabled={running}
        onClick={() => {
          setStep(-1);
          setRunning(true);
        }}
      >
        <Play size={15} />
        {running ? t.demos.busy : t.demos.runQuery}
      </button>
      <p className="fine">{t.demos.nanoNote}</p>
    </div>
  );
}
function TerminalDemo({ t, locale }: { t: Copy; locale: Locale }) {
  const [stage, setStage] = useState(0);
  const [revealed, setRevealed] = useState(true);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const id = setTimeout(() => setRevealed(true), 350);
    return () => clearTimeout(id);
  }, [stage]);
  const messages = {
    en: [
      'Sample connection established',
      'Sample command output',
      'Sample resource metrics',
      'Sample file transfer complete',
    ],
    ru: [
      'Пример соединения установлен',
      'Пример вывода команды',
      'Пример метрик ресурсов',
      'Пример передачи файла завершён',
    ],
    kz: [
      'Үлгі қосылым орнатылды',
      'Команда нәтижесінің үлгісі',
      'Ресурс көрсеткіштерінің үлгісі',
      'Үлгі файл жіберу аяқталды',
    ],
  }[locale];
  const commands = [
    'ssh deploy@demo.example',
    'uname -s && pwd',
    'jafari status demo',
    'jafari sftp demo',
  ];
  return (
    <div className="terminal-demo">
      <div className="terminal-bar">
        <div className="window-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <span className="mono">jafari / demo</span>
        <span className="sample-label">{t.ui.sample}</span>
      </div>
      <div className="terminal-tabs" role="group" aria-label={t.demos.terminalTitle}>
        {t.demos.terminalSteps.map((label, i) => (
          <button
            key={label}
            aria-pressed={stage === i}
            onClick={() => {
              if (stage !== i) {
                setStage(i);
                setRevealed(matchMedia('(prefers-reduced-motion:reduce)').matches);
              }
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="terminal-screen">
        <p className="mono terminal-host">
          <Server size={15} /> deploy@demo.example
        </p>
        <p className="mono terminal-command">
          <span>$</span> {commands[stage]}
        </p>
        <div className={revealed ? 'terminal-output ready' : 'terminal-output'} role="status">
          {stage === 0 ? (
            <>
              <p className="terminal-ok">✓ {messages[0]}</p>
              <p>Linux / Ubuntu 24.04 LTS</p>
              <p>~ /home/deploy</p>
            </>
          ) : stage === 1 ? (
            <>
              <p>Linux</p>
              <p>/home/deploy</p>
              <p className="terminal-ok">✓ {messages[1]}</p>
            </>
          ) : stage === 2 ? (
            <>
              <div className="terminal-metrics">
                {[
                  ['CPU', '34%'],
                  ['RAM', '2.3 / 3.8 GiB'],
                  ['SSH', '17 ms'],
                ].map(([k, v]) => (
                  <div key={k}>
                    <span>{k}</span>
                    <strong>{v}</strong>
                  </div>
                ))}
              </div>
              <p className="fine">{messages[2]}</p>
            </>
          ) : (
            <>
              <p>photo.jpg → /srv/assets/</p>
              <div className="transfer-track">
                <i />
              </div>
              <p className="terminal-ok">✓ {messages[3]}</p>
            </>
          )}
        </div>
        <span className="cursor-block" aria-hidden="true" />
      </div>
      <div className="terminal-status">
        <TerminalIcon size={14} />
        {t.demos.terminalStatus}
        <span className="mono">UTF-8 · bash</span>
      </div>
      <p className="fine terminal-note">{t.demos.terminalNote}</p>
    </div>
  );
}
