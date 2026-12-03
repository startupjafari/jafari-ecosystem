/**
 * Tiny, dependency-free syntax highlighter for CodeBlock.
 *
 * - Pure and deterministic: the same input always yields the same tokens, so
 *   server-rendered markup and the hydrated client markup match.
 * - Lossless: concatenating every token value returns the input exactly.
 * - Regex rules with the sticky (`y`) flag are tried in order at each position;
 *   the first non-empty match wins. Unmatched characters are plain text.
 *
 * It is intentionally approximate (no parser), tuned for short documentation
 * snippets in: ts/tsx/js/jsx, json, bash/shell, rust, python, http, toml.
 */

export type TokenType =
  | 'comment'
  | 'keyword'
  | 'string'
  | 'number'
  | 'constant'
  | 'function'
  | 'type'
  | 'property'
  | 'punctuation'
  | 'operator'
  | 'tag'
  | 'attr'
  | 'variable'
  | 'prompt'
  | 'heading';

export interface Token {
  /** null = plain text */
  type: TokenType | null;
  value: string;
}

export type Language =
  | 'ts'
  | 'tsx'
  | 'js'
  | 'jsx'
  | 'json'
  | 'bash'
  | 'shell'
  | 'rust'
  | 'python'
  | 'http'
  | 'toml'
  | 'text';

const ALIASES: Record<string, Language> = {
  ts: 'ts',
  typescript: 'ts',
  mts: 'ts',
  cts: 'ts',
  tsx: 'tsx',
  js: 'js',
  javascript: 'js',
  mjs: 'js',
  cjs: 'js',
  jsx: 'jsx',
  json: 'json',
  jsonc: 'json',
  json5: 'json',
  bash: 'bash',
  sh: 'bash',
  zsh: 'bash',
  shell: 'shell',
  console: 'shell',
  terminal: 'shell',
  rust: 'rust',
  rs: 'rust',
  python: 'python',
  py: 'python',
  http: 'http',
  toml: 'toml',
  text: 'text',
  txt: 'text',
  plaintext: 'text',
};

/** Map a language name or alias to a supported language (`text` if unknown). */
export function normalizeLanguage(language?: string): Language {
  if (!language) return 'text';
  return ALIASES[language.toLowerCase()] ?? 'text';
}

type Rule = readonly [TokenType | null, RegExp];

function tokenize(code: string, rules: readonly Rule[]): Token[] {
  const out: Token[] = [];
  let plain = '';
  let i = 0;
  const flush = () => {
    if (plain) {
      out.push({ type: null, value: plain });
      plain = '';
    }
  };
  outer: while (i < code.length) {
    for (const [type, re] of rules) {
      re.lastIndex = i;
      const match = re.exec(code);
      if (match && match[0].length > 0) {
        if (type === null) plain += match[0];
        else {
          flush();
          out.push({ type, value: match[0] });
        }
        i += match[0].length;
        continue outer;
      }
    }
    plain += code[i];
    i += 1;
  }
  flush();
  return out;
}

const WS: Rule = [null, /\s+/y];

/* --------------------------------------------------------- JS / TS / JSX -- */
const JS_KEYWORDS =
  'abstract|as|async|await|break|case|catch|class|const|continue|debugger|declare|default|delete|do|else|enum|export|extends|finally|for|from|function|get|if|implements|import|in|infer|instanceof|interface|is|keyof|let|namespace|new|of|private|protected|public|readonly|return|satisfies|set|static|super|switch|this|throw|try|type|typeof|var|void|while|with|yield';

const jsBase = (jsx: boolean): Rule[] => [
  WS,
  ['comment', /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/y],
  ['string', /`(?:\\[\s\S]|\$\{[^}]*\}|[^`\\])*`?|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?/y],
  ...(jsx
    ? ([
        ['tag', /<\/[A-Za-z][\w.:-]*|<\/?>/y],
        ['tag', /(?<=^|[\s({[=>,?:&|]|return)<[A-Za-z][\w.:-]*/y],
        ['tag', /\/?>(?=\s*(?:$|[\n<{)A-Za-z]))/y],
        ['attr', /[A-Za-z_][\w-]*(?==[{"'])/y],
        // Text content directly before a closing tag: <Button>Save</Button>
        [null, /(?<=>)[^<>{}\n]+(?=<\/)/y],
      ] as Rule[])
    : []),
  ['keyword', new RegExp(`\\b(?:${JS_KEYWORDS})\\b`, 'y')],
  ['constant', /\b(?:true|false|null|undefined|NaN|Infinity)\b/y],
  ['type', /\b(?:string|number|boolean|bigint|symbol|object|unknown|never|any)\b(?!\s*:)/y],
  ['function', /[A-Za-z_$][\w$]*(?=\s*(?:<[^<>()\n]*>)?\s*\()/y],
  ['property', /(?<=\.)[A-Za-z_$][\w$]*/y],
  ['property', /[A-Za-z_$][\w$]*(?=\s*\??:(?!:))/y],
  ['type', /[A-Z][\w$]*/y],
  [null, /[A-Za-z_$][\w$]*/y],
  [
    'number',
    /(?:0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)n?/y,
  ],
  ['operator', /=>|\.\.\.|[-+*/%=!<>&|^~?:]+/y],
  ['punctuation', /[{}()[\];,.@#]/y],
];

const JS_RULES = jsBase(false);
const JSX_RULES = jsBase(true);

/* ------------------------------------------------------------------ JSON -- */
const JSON_RULES: Rule[] = [
  WS,
  ['comment', /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/y],
  ['property', /"(?:\\.|[^"\\\n])*"(?=\s*:)/y],
  ['string', /"(?:\\.|[^"\\\n])*"?/y],
  ['number', /-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y],
  ['constant', /\b(?:true|false|null)\b/y],
  ['punctuation', /[{}[\],:]/y],
];

/* ------------------------------------------------------------ Bash/shell -- */
const BASH_RULES: Rule[] = [
  [null, /[ \t]+|\\\n/y],
  [null, /\n/y],
  ['comment', /(?<=^|\s)#[^\n]*/y],
  ['string', /"(?:\\[\s\S]|[^"\\])*"?|'[^']*'?/y],
  ['variable', /\$(?:\{[^}\n]*\}|[A-Za-z_]\w*|[0-9@#?*!$-])/y],
  ['punctuation', /\$\(|[(){}[\]]/y],
  [
    'keyword',
    /\b(?:if|then|else|elif|fi|for|while|until|do|done|case|esac|in|function|return|export|local|readonly|unset|source|alias|exit)\b(?![\w./-])/y,
  ],
  ['function', /(?<=(?:^|\n|[|;&(]|&&|\|\||\$\(|\bsudo)[ \t]*)[A-Za-z_./~][\w./+~-]*/y],
  ['attr', /(?<=\s)--?[A-Za-z0-9][\w-]*/y],
  ['number', /\b\d+(?:\.\d+)*\b(?![\w-])/y],
  ['operator', /&&|\|\||>>|[|><;&=]/y],
  [null, /[^\s"'$|&;<>(){}[\]#=]+/y],
];

/** Console transcripts: lines starting with `$ ` are commands, the rest is output. */
function shellTokens(code: string): Token[] {
  const lines = code.split('\n');
  if (!lines.some((l) => /^\$ /.test(l))) return tokenize(code, BASH_RULES);
  const out: Token[] = [];
  lines.forEach((line, index) => {
    if (index > 0) out.push({ type: null, value: '\n' });
    if (line.startsWith('$ ')) {
      out.push({ type: 'prompt', value: '$ ' });
      out.push(...tokenize(line.slice(2), BASH_RULES));
    } else if (line.startsWith('#')) {
      out.push({ type: 'comment', value: line });
    } else if (line) {
      out.push({ type: null, value: line });
    }
  });
  return out;
}

/* ------------------------------------------------------------------ Rust -- */
const RUST_RULES: Rule[] = [
  WS,
  ['comment', /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/y],
  ['string', /b?r(#*)"[\s\S]*?"\1|b?"(?:\\[\s\S]|[^"\\])*"?/y],
  ['string', /b?'(?:\\(?:x[\da-fA-F]{2}|u\{[\da-fA-F]+\}|.)|[^'\\\n])'/y],
  ['attr', /'[a-z_]\w*\b(?!')/y],
  ['attr', /#!?\[[^\]\n]*\]/y],
  ['function', /[a-z_]\w*!(?=\s*[([{])/y],
  [
    'keyword',
    /\b(?:as|async|await|break|const|continue|crate|dyn|else|enum|extern|fn|for|if|impl|in|let|loop|match|mod|move|mut|pub|ref|return|self|Self|static|struct|super|trait|type|unsafe|use|where|while)\b/y,
  ],
  ['constant', /\b(?:true|false)\b/y],
  ['type', /\b(?:[iu](?:8|16|32|64|128|size)|f32|f64|bool|char|str)\b/y],
  ['function', /[a-z_]\w*(?=\s*(?:::<[^>\n]*>)?\s*\()/y],
  ['property', /(?<=\.)[a-z_]\w*/y],
  ['type', /[A-Z]\w*/y],
  [null, /[A-Za-z_]\w*/y],
  [
    'number',
    /0x[\da-fA-F_]+|0b[01_]+|0o[0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?(?:_?(?:[iu](?:8|16|32|64|128|size)|f32|f64))?/y,
  ],
  ['operator', /::|->|=>|\.\.=?|[-+*/%=!<>&|^?]+/y],
  ['punctuation', /[{}()[\];,.:#]/y],
];

/* ---------------------------------------------------------------- Python -- */
const PY_RULES: Rule[] = [
  WS,
  ['comment', /#[^\n]*/y],
  [
    'string',
    /[rbfuRBFU]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)/y,
  ],
  ['attr', /@[A-Za-z_][\w.]*/y],
  ['function', /(?<=\bdef\s+)[A-Za-z_]\w*/y],
  ['type', /(?<=\bclass\s+)[A-Za-z_]\w*/y],
  [
    'keyword',
    /\b(?:and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|match|case)\b/y,
  ],
  ['constant', /\b(?:True|False|None)\b/y],
  ['variable', /\b(?:self|cls)\b/y],
  ['function', /[A-Za-z_]\w*(?=\s*\()/y],
  ['property', /(?<=\.)[A-Za-z_]\w*/y],
  ['type', /[A-Z]\w*/y],
  [null, /[A-Za-z_]\w*/y],
  ['number', /0[xX][\da-fA-F_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?j?/y],
  ['operator', /->|\*\*|\/\/|[-+*/%=!<>&|^~@:]+/y],
  ['punctuation', /[{}()[\];,.]/y],
];

/* ------------------------------------------------------------------ TOML -- */
const TOML_RULES: Rule[] = [
  [null, /[ \t]+|\r?\n/y],
  ['comment', /#[^\n]*/y],
  ['heading', /(?<=(?:^|\n)[ \t]*)\[\[?[^\]\n]*\]\]?/y],
  [
    'property',
    /(?<=(?:^|\n|\{|,)[ \t]*)(?:[A-Za-z0-9_-]+|"[^"\n]*")(?:\.(?:[A-Za-z0-9_-]+|"[^"\n]*"))*(?=[ \t]*=)/y,
  ],
  ['string', /"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'[^'\n]*'?/y],
  ['number', /\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?)?/y],
  ['number', /[+-]?(?:0x[\da-fA-F_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)\b/y],
  ['constant', /\b(?:true|false|inf|nan)\b/y],
  ['punctuation', /[[\]{},=.]/y],
];

/* ------------------------------------------------------------------ HTTP -- */
const HTTP_HEAD_RULES: Rule[] = [
  [null, /[ \t]+|\r?\n/y],
  ['keyword', /(?<=^|\n)(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS|CONNECT|TRACE)\b/y],
  ['keyword', /HTTP\/[\d.]+/y],
  ['property', /(?<=^|\n)[A-Za-z0-9-]+(?=:)/y],
  ['string', /(?<=^(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS|CONNECT|TRACE) )\S+/y],
  ['number', /(?<=HTTP\/[\d.]+ )\d{3}\b/y],
  ['punctuation', /:/y],
  [null, /[^\s:]+/y],
];

function httpTokens(code: string): Token[] {
  const split = /\r?\n\r?\n/.exec(code);
  if (!split) return tokenize(code, HTTP_HEAD_RULES);
  const head = code.slice(0, split.index);
  const body = code.slice(split.index + split[0].length);
  const bodyIsJson = /^\s*[[{]/.test(body);
  // A request followed by its response: highlight the next message the same way.
  const bodyIsMessage = /^(?:HTTP\/[\d.]+ \d|(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS) \S)/.test(
    body,
  );
  const rest: Token[] = bodyIsJson
    ? tokenize(body, JSON_RULES)
    : bodyIsMessage
      ? httpTokens(body)
      : body
        ? [{ type: null, value: body }]
        : [];
  return [...tokenize(head, HTTP_HEAD_RULES), { type: null, value: split[0] }, ...rest];
}

/* ------------------------------------------------------------------- API -- */

/** Tokenize `code` in `language`. Unknown languages yield a single plain token. */
export function highlight(code: string, language?: string): Token[] {
  switch (normalizeLanguage(language)) {
    case 'ts':
    case 'js':
      return tokenize(code, JS_RULES);
    case 'tsx':
    case 'jsx':
      return tokenize(code, JSX_RULES);
    case 'json':
      return tokenize(code, JSON_RULES);
    case 'bash':
      return tokenize(code, BASH_RULES);
    case 'shell':
      return shellTokens(code);
    case 'rust':
      return tokenize(code, RUST_RULES);
    case 'python':
      return tokenize(code, PY_RULES);
    case 'http':
      return httpTokens(code);
    case 'toml':
      return tokenize(code, TOML_RULES);
    case 'text':
      return code ? [{ type: null, value: code }] : [];
  }
}

/** Tokens grouped by line (tokens that span lines are split). Always ≥ 1 line. */
export function highlightLines(code: string, language?: string): Token[][] {
  const lines: Token[][] = [[]];
  for (const token of highlight(code, language)) {
    const parts = token.value.split('\n');
    parts.forEach((part, index) => {
      if (index > 0) lines.push([]);
      if (part) lines[lines.length - 1]!.push({ type: token.type, value: part });
    });
  }
  return lines;
}
