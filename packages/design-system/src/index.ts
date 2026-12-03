/**
 * Public API of @jafari/design-system.
 * - components/: primitives and patterns (owned by the design-system track)
 * - lib/: helpers shared with apps (class merging, highlighter, clipboard)
 * - chrome/: global site chrome — header, product menu, mobile nav, product
 *   sub-navigation, footer, theme toggle (owned by the navigation/motion track)
 */
export { cn } from './lib/cn';
export { highlight, highlightLines, normalizeLanguage } from './lib/highlight';
export type { Language, Token, TokenType } from './lib/highlight';
export { copyToClipboard } from './lib/clipboard';
export * from './components';
export * from './chrome';
