# Code highlighting

`CodeBlock` colours code with a small built-in highlighter, `packages/design-system/src/lib/highlight.ts`.
It is about 350 lines and has no dependencies. It is not a grammar engine: it covers the languages the
JAFARI sites show (install commands, config files, short API and library samples) well enough to read, and
nothing more.

## Guarantees

- **Deterministic.** The same input always gives the same tokens, so server-rendered and hydrated markup
  match. `code-block.test.tsx` renders every sample twice with `renderToString` and compares the output.
- **Lossless.** Joining the token values gives back the input exactly. Copy uses the original source, never
  the rendered text.
- **Safe.** The output is a list of `{ type, value }` objects rendered as React text, so nothing is injected
  as HTML.
- **Linear.** Each rule is a sticky (`y`) regular expression tried at the current position. Unmatched
  characters are emitted as plain text, so the tokenizer cannot loop.

## API

```ts
import { highlight, highlightLines, normalizeLanguage, type Token } from '@jafari/design-system';

highlight('const a = 1;', 'ts');
// [{ type: 'keyword', value: 'const' }, { type: null, value: ' a ' }, { type: 'operator', value: '=' }, …]

highlightLines(code, 'rust'); // Token[][]: one array per line, always at least one line
normalizeLanguage('py'); // 'python'; unknown names return 'text'
```

## Languages

| Language | Aliases                              | Highlights                                                                                                                                                                 |
| -------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ts`     | `typescript`, `mts`, `cts`           | Keywords, strings and template literals, numbers, comments, built-in and capitalised types, functions, properties, object keys.                                            |
| `js`     | `javascript`, `mjs`, `cjs`           | Same rules as `ts`.                                                                                                                                                        |
| `tsx`    | —                                    | `ts` plus JSX tags, closing tags, attributes and JSX text.                                                                                                                 |
| `jsx`    | —                                    | Same rules as `tsx`.                                                                                                                                                       |
| `json`   | `jsonc`, `json5`                     | Keys (`property`), strings, numbers, `true` / `false` / `null`, comments.                                                                                                  |
| `bash`   | `sh`, `zsh`                          | Commands (`function`), flags (`attr`), strings, variables, keywords, operators, comments.                                                                                  |
| `shell`  | `console`, `terminal`                | Transcripts: lines starting with `$ ` are commands (prompt not selectable), `#` lines are comments, other lines are output. Without any `$ ` line it falls back to `bash`. |
| `rust`   | `rs`                                 | Keywords, primitive and capitalised types, macros, lifetimes and attributes (`attr`), functions, numbers with suffixes.                                                    |
| `python` | `py`                                 | Keywords, strings including triple-quoted and prefixed, decorators, `def` and `class` names, `self` / `cls`, constants.                                                    |
| `toml`   | —                                    | `[table]` and `[[array]]` headers (`heading`), keys, strings, numbers, dates, booleans, comments.                                                                          |
| `http`   | —                                    | Method, `HTTP/x.y`, target, status code, header names. A JSON body is highlighted as JSON. A response after a blank line is highlighted as a second message.               |
| `text`   | `txt`, `plaintext`, anything unknown | No highlighting.                                                                                                                                                           |

CSS, HTML, YAML, SQL and Go are not supported yet and render as plain text.

## Token types and colours

| Token type    | Class              | Colour token                          |
| ------------- | ------------------ | ------------------------------------- |
| `comment`     | `.tok-comment`     | `syntax.comment` (italic)             |
| `keyword`     | `.tok-keyword`     | `syntax.keyword`                      |
| `string`      | `.tok-string`      | `syntax.string`                       |
| `number`      | `.tok-number`      | `syntax.number`                       |
| `constant`    | `.tok-constant`    | `syntax.number`                       |
| `function`    | `.tok-function`    | `syntax.function`                     |
| `type`        | `.tok-type`        | `syntax.type`                         |
| `property`    | `.tok-property`    | `syntax.property`                     |
| `punctuation` | `.tok-punctuation` | `syntax.punctuation`                  |
| `operator`    | `.tok-operator`    | `syntax.operator`                     |
| `tag`         | `.tok-tag`         | `syntax.tag`                          |
| `attr`        | `.tok-attr`        | `syntax.attr`                         |
| `variable`    | `.tok-variable`    | `syntax.variable`                     |
| `prompt`      | `.tok-prompt`      | `syntax.comment`, `user-select: none` |
| `heading`     | `.tok-heading`     | `syntax.keyword`, weight 600          |

The classes apply inside an element with the `jf-code` class. `CodeBlock` adds it, and hand-written `<pre>`
samples can use it too. Every colour meets 4.5:1 on `code-bg` in both themes (see
[tokens.md § Syntax colours](tokens.md#syntax-colours)).

## Adding a language

1. Add the name to the `Language` union and its aliases to `ALIASES`.
2. Write a rule list: `[type | null, /sticky-regex/y][]`.
   - Order matters: the first rule that matches at the current position wins. Put comments and strings first,
     then keywords, then generic identifiers.
   - Start with the shared whitespace rule `WS`.
   - End with a catch-all for identifiers, so words are not split into single plain characters.
   - Every regex must use the `y` flag and must not match the empty string. Empty matches are skipped and
     fall through to the next rule.
3. Add a `case` in `highlight()`. Use a small function, like `shellTokens` or `httpTokens`, when the
   language needs line or section modes.
4. Add a sample to `SAMPLES` in `code-block.test.tsx`. The tests check that it is lossless and deterministic,
   and that its main token kinds are recognised.
5. Add the language to the `CodeBlock` docs (`apps/design-system/src/pages/components/code.tsx`) and to the
   table above.

If a site needs full grammars for many languages, use a build-time highlighter in that site rather than
growing this one.
