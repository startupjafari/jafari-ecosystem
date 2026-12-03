/**
 * Copy text to the clipboard. Uses the async Clipboard API and falls back to a
 * hidden textarea + execCommand for insecure origins and older browsers.
 * Browser-only: call it from event handlers, never during render.
 */
export async function copyToClipboard(text: string): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Permission denied or insecure context: try the legacy path below.
    }
  }
  if (typeof document === 'undefined') throw new Error('Clipboard is not available');
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '0';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = (() => {
    try {
      return document.execCommand('copy');
    } finally {
      textarea.remove();
    }
  })();
  if (!ok) throw new Error('Copy command was rejected');
}
