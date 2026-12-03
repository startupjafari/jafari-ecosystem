import {
  applyTheme,
  getThemePreference,
  resolveTheme,
  setThemePreference,
  THEME_STORAGE_KEY,
  type ThemePreference,
} from '@jafari/shared-utils';
import { useSyncExternalStore } from 'react';

/*
 * One tiny store shared by every ThemeToggle on the page (header, mobile
 * sheet, footer), so they always agree. The preference itself lives in
 * localStorage + the .jafari.tech cookie (see @jafari/shared-utils/theme).
 */

const listeners = new Set<() => void>();
let detachGlobal: (() => void) | null = null;

function emit(): void {
  for (const listener of listeners) listener();
}

/** Window listeners that exist while at least one toggle is mounted. */
function attachGlobal(): () => void {
  const media =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: light)')
      : null;
  // Follow the OS theme live while the preference is "system".
  const onSystemChange = () => {
    if (getThemePreference() === 'system') applyTheme(resolveTheme('system'));
  };
  // Another tab changed the preference.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== THEME_STORAGE_KEY) return;
    applyTheme(resolveTheme(getThemePreference()));
    emit();
  };
  media?.addEventListener?.('change', onSystemChange);
  window.addEventListener('storage', onStorage);
  return () => {
    media?.removeEventListener?.('change', onSystemChange);
    window.removeEventListener('storage', onStorage);
  };
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (!detachGlobal && typeof window !== 'undefined') detachGlobal = attachGlobal();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && detachGlobal) {
      detachGlobal();
      detachGlobal = null;
    }
  };
}

/** Neutral on the server: no option is selected until the client knows. */
const getServerSnapshot = (): ThemePreference | null => null;

export function selectThemePreference(preference: ThemePreference): void {
  setThemePreference(preference);
  emit();
}

/**
 * Current theme preference, or `null` on the server and during hydration
 * (the real value is read right after hydration — no mismatch).
 */
export function useThemePreference(): [
  preference: ThemePreference | null,
  select: (preference: ThemePreference) => void,
] {
  const preference = useSyncExternalStore(subscribe, getThemePreference, getServerSnapshot);
  return [preference, selectThemePreference];
}
