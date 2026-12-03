import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react';

/**
 * Deferred hydration for heavy sections below the fold.
 *
 * The server renders the section normally, so the prerendered HTML is complete
 * (and works without JavaScript). In the browser the section's code is loaded
 * only when the section comes within `margin` of the viewport (or when the
 * visitor jumps to it). Until then React keeps the server HTML in a dehydrated
 * Suspense boundary and hydrates it as soon as the chunk arrives, without a
 * mismatch: the markup is the same.
 *
 * Why: the chart library (~71 KB gzip) plus the shared chrome leave little room
 * under the 200 KB initial-JavaScript budget; the playground, the code samples
 * and their highlighter are only needed once someone scrolls to them.
 */
export function whenNear(id: string, margin = '600px'): Promise<void> {
  return new Promise((resolve) => {
    const target = document.getElementById(id);
    if (!target || typeof IntersectionObserver === 'undefined' || location.hash === `#${id}`) {
      resolve();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          resolve();
        }
      },
      { rootMargin: `${margin} 0px ${margin} 0px` },
    );
    observer.observe(target);
    // Following an in-page link to this section loads it at once.
    const onHash = () => {
      if (location.hash === `#${id}`) {
        observer.disconnect();
        window.removeEventListener('hashchange', onHash);
        resolve();
      }
    };
    window.addEventListener('hashchange', onHash);
  });
}

export function deferred<P extends object>(
  id: string,
  load: () => Promise<ComponentType<P>>,
): LazyExoticComponent<ComponentType<P>> {
  return lazy(() =>
    whenNear(id)
      .then(load)
      .then((component) => ({ default: component })),
  );
}

export interface IslandProps<P extends object> {
  /** The component itself, on the server only (undefined in the browser build). */
  server: ComponentType<P> | null;
  /** The deferred component for the browser. */
  client: LazyExoticComponent<ComponentType<P>>;
  props: P;
}

export function Island<P extends object>({
  server: Server,
  client: Client,
  props,
}: IslandProps<P>) {
  return (
    <Suspense fallback={null}>{Server ? <Server {...props} /> : <Client {...props} />}</Suspense>
  );
}
