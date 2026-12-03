/**
 * Public API of @jafari/design-system.
 * - components/: primitives and patterns (owned by the design-system track)
 * - chrome/: global site chrome — header, product menu, mobile nav, product
 *   sub-navigation, footer, theme toggle (owned by the navigation/motion track)
 */
export { cn } from './lib/cn';
export * from './components';
export * from './chrome';
