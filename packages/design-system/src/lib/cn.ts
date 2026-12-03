import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * tailwind-merge only knows Tailwind's default theme. Without this, custom
 * names such as `text-h1` would be classified as text *colours* and dropped
 * when merged with `text-fg`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['display', 'h1', 'h2', 'h3', 'h4', 'lead', 'body', 'small', 'caption', 'code'],
      container: ['content', 'wide', 'prose'],
      ease: ['standard', 'emphasized', 'exit'],
      shadow: ['edge'],
      animate: [
        'jf-fade-in',
        'jf-fade-out',
        'jf-dialog-in',
        'jf-dialog-out',
        'jf-pop-in',
        'jf-pop-out',
        'jf-toast-in',
        'jf-toast-out',
        'jf-toast-swipe-out',
        'jf-shimmer',
        'jf-spin',
      ],
    },
  },
});

/** Merge class names; later Tailwind classes win over earlier conflicting ones. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
