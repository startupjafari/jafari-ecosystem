import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { highlight, highlightLines, normalizeLanguage, type Token } from '../lib/highlight';
import { CodeBlock } from './code-block';

const SAMPLES: Record<string, string> = {
  ts: `import { defineConfig } from 'vite';
// Shared config
export const port: number = 5310; /* dev */
async function load<T>(url: string): Promise<T> {
  const res = await fetch(\`\${url}?v=1\`);
  return res.json() as T;
}`,
  tsx: `export function Hero({ title }: Props) {
  return (
    <Section id="hero" eyebrow="Charts">
      <Button onClick={() => go(1)}>Get started</Button>
    </Section>
  );
}`,
  js: `const n = 0x1f + 2.5e3; let ok = true && null;`,
  json: `{
  "name": "@jafari/design-system",
  "private": true,
  "version": 1.0,
  "tags": ["ui", null]
}`,
  bash: `# install
pnpm add @startupjafari/charts
export PORT=9000 && docker run -p 9000:9000 --name "storage" $IMAGE | tee log.txt`,
  shell: `$ jafari-nano ask "2 + 2"
4
# answered by: algorithm
$ echo $HOME`,
  rust: `#[derive(Debug, Clone)]
pub struct Bucket<'a> { name: &'a str, size: u64 }
fn main() -> Result<(), Box<dyn Error>> {
    let c = 'x';
    println!("{} {}", r#"raw"#, 42_u64);
    Ok(())
}`,
  python: `@dataclass
class Model:
    def run(self, prompt: str) -> str:
        """Docstring."""
        return f"ok {prompt}" if True else None  # comment`,
  http: `PUT /bucket/photos/cat.jpg HTTP/1.1
Host: localhost:9000
Content-Type: application/json

{"ok": true, "size": 12}`,
  toml: `# Cargo
[package]
name = "jafari-storage"
version = "0.2.0"
edition = 2021
published = 1979-05-27T07:32:00Z

[[bin]]
deps = { serde = "1", tokio = { version = "1" } }
enabled = true`,
};

const join = (tokens: Token[]) => tokens.map((t) => t.value).join('');
const typesOf = (tokens: Token[], type: Token['type']) =>
  tokens.filter((t) => t.type === type).map((t) => t.value.trim());

describe('highlight()', () => {
  it.each(Object.entries(SAMPLES))('%s: lossless and deterministic', (lang, code) => {
    const a = highlight(code, lang);
    const b = highlight(code, lang);
    expect(join(a)).toBe(code);
    expect(a).toEqual(b);
    expect(a.some((t) => t.type !== null)).toBe(true);
    // Lines round-trip too.
    expect(highlightLines(code, lang).map(join).join('\n')).toBe(code);
  });

  it('recognises the main token kinds per language', () => {
    const ts = highlight(SAMPLES.ts!, 'ts');
    expect(typesOf(ts, 'keyword')).toEqual(
      expect.arrayContaining([
        'import',
        'from',
        'export',
        'const',
        'async',
        'function',
        'await',
        'return',
        'as',
      ]),
    );
    expect(typesOf(ts, 'string')).toContain("'vite'");
    expect(typesOf(ts, 'comment')).toEqual(['// Shared config', '/* dev */']);
    expect(typesOf(ts, 'number')).toContain('5310');
    expect(typesOf(ts, 'function')).toEqual(expect.arrayContaining(['load', 'fetch', 'json']));
    expect(typesOf(ts, 'type')).toEqual(
      expect.arrayContaining(['number', 'string', 'Promise', 'T']),
    );

    const tsx = highlight(SAMPLES.tsx!, 'tsx');
    expect(typesOf(tsx, 'tag')).toEqual(
      expect.arrayContaining(['<Section', '<Button', '</Button', '</Section']),
    );
    expect(typesOf(tsx, 'attr')).toEqual(expect.arrayContaining(['id', 'eyebrow', 'onClick']));
    expect(tsx.find((t) => t.value === 'Get started')?.type).toBeNull();

    const json = highlight(SAMPLES.json!, 'json');
    expect(typesOf(json, 'property')).toEqual(['"name"', '"private"', '"version"', '"tags"']);
    expect(typesOf(json, 'constant')).toEqual(['true', 'null']);

    const bash = highlight(SAMPLES.bash!, 'bash');
    expect(typesOf(bash, 'comment')).toEqual(['# install']);
    expect(typesOf(bash, 'function')).toEqual(expect.arrayContaining(['pnpm', 'docker', 'tee']));
    expect(typesOf(bash, 'attr')).toEqual(['-p', '--name']);
    expect(typesOf(bash, 'variable')).toEqual(['$IMAGE']);
    expect(typesOf(bash, 'string')).toEqual(['"storage"']);
    expect(typesOf(bash, 'keyword')).toEqual(['export']);

    const shell = highlight(SAMPLES.shell!, 'console');
    expect(typesOf(shell, 'prompt')).toEqual(['$', '$']);
    expect(typesOf(shell, 'function')).toEqual(['jafari-nano', 'echo']);
    expect(typesOf(shell, 'comment')).toEqual(['# answered by: algorithm']);
    expect(shell.find((t) => t.value === '4')?.type).toBeNull();

    const rust = highlight(SAMPLES.rust!, 'rs');
    expect(typesOf(rust, 'attr')).toEqual(
      expect.arrayContaining(['#[derive(Debug, Clone)]', "'a"]),
    );
    expect(typesOf(rust, 'keyword')).toEqual(
      expect.arrayContaining(['pub', 'struct', 'fn', 'dyn', 'let']),
    );
    expect(typesOf(rust, 'function')).toEqual(expect.arrayContaining(['main', 'println!']));
    expect(typesOf(rust, 'string')).toEqual(expect.arrayContaining(["'x'", 'r#"raw"#', '"{} {}"']));
    expect(typesOf(rust, 'number')).toContain('42_u64');

    const py = highlight(SAMPLES.python!, 'py');
    expect(typesOf(py, 'attr')).toEqual(['@dataclass']);
    expect(typesOf(py, 'type')).toContain('Model');
    expect(typesOf(py, 'function')).toContain('run');
    expect(typesOf(py, 'constant')).toEqual(['True', 'None']);
    expect(typesOf(py, 'string')).toEqual(['"""Docstring."""', 'f"ok {prompt}"']);

    const http = highlight(SAMPLES.http!, 'http');
    expect(typesOf(http, 'keyword')).toEqual(['PUT', 'HTTP/1.1']);
    expect(typesOf(http, 'string')).toEqual(['/bucket/photos/cat.jpg']);
    expect(typesOf(http, 'property')).toEqual(['Host', 'Content-Type', '"ok"', '"size"']);

    const toml = highlight(SAMPLES.toml!, 'toml');
    expect(typesOf(toml, 'heading')).toEqual(['[package]', '[[bin]]']);
    expect(typesOf(toml, 'property')).toEqual(
      expect.arrayContaining([
        'name',
        'version',
        'edition',
        'published',
        'deps',
        'serde',
        'tokio',
        'enabled',
      ]),
    );
    expect(typesOf(toml, 'number')).toEqual(
      expect.arrayContaining(['2021', '1979-05-27T07:32:00Z']),
    );
  });

  it('http: highlights a response that follows the request', () => {
    const exchange = `GET /photos HTTP/1.1
Host: localhost:9000

HTTP/1.1 200 OK
Content-Type: application/json

{"keyCount": 2}`;
    const tokens = highlight(exchange, 'http');
    expect(tokens.map((t) => t.value).join('')).toBe(exchange);
    expect(typesOf(tokens, 'keyword')).toEqual(['GET', 'HTTP/1.1', 'HTTP/1.1']);
    expect(typesOf(tokens, 'number')).toEqual(['200', '2']);
    expect(typesOf(tokens, 'property')).toEqual(['Host', 'Content-Type', '"keyCount"']);
  });

  it('falls back to plain text for unknown languages', () => {
    expect(normalizeLanguage('cobol')).toBe('text');
    expect(highlight('MOVE A TO B', 'cobol')).toEqual([{ type: null, value: 'MOVE A TO B' }]);
    expect(highlight('', 'ts')).toEqual([]);
    expect(highlightLines('', 'ts')).toEqual([[]]);
  });
});

describe('CodeBlock', () => {
  it('renders identical markup on repeated server renders (hydration-safe)', () => {
    for (const [lang, code] of Object.entries(SAMPLES)) {
      const a = renderToString(
        <CodeBlock code={code} language={lang} filename={`example.${lang}`} showLineNumbers />,
      );
      const b = renderToString(
        <CodeBlock code={code} language={lang} filename={`example.${lang}`} showLineNumbers />,
      );
      expect(a).toBe(b);
      expect(a).toContain('tok-');
    }
  });

  it('shows filename, language and line numbers that are not part of the text', () => {
    render(
      <CodeBlock
        code={'a\n\nb'}
        language="ts"
        filename="main.ts"
        showLineNumbers
        highlightLines={[3]}
      />,
    );
    expect(screen.getByText('main.ts')).toBeInTheDocument();
    expect(screen.getByText('ts')).toBeInTheDocument();
    const lines = document.querySelectorAll('[data-line]');
    expect(lines).toHaveLength(3);
    expect(lines[0]!.querySelector('[aria-hidden="true"]')).toHaveTextContent('1');
    expect(lines[2]!.className).toContain('bg-accent-soft');
    // The scroll container is keyboard focusable.
    expect(document.querySelector('pre')).toHaveAttribute('tabindex', '0');
  });

  it('copies the exact source (without line numbers) and gives feedback', async () => {
    const user = userEvent.setup();
    const code = `
const a = 1;
const b = 2;
`;
    render(<CodeBlock code={code} language="ts" filename="nums.ts" showLineNumbers />);
    await user.click(screen.getByRole('button', { name: 'Copy code' }));
    expect(await navigator.clipboard.readText()).toBe('const a = 1;\nconst b = 2;');
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
  });

  it('has a floating copy button without a header and can disable copying', () => {
    const { rerender, container } = render(<CodeBlock code="echo hi" />);
    expect(within(container).getByRole('button', { name: 'Copy code' })).toBeInTheDocument();
    rerender(<CodeBlock code="echo hi" copyable={false} />);
    expect(within(container).queryByRole('button')).not.toBeInTheDocument();
  });
});
