/**
 * Theme preference shared by every JAFARI site.
 *
 * - `system` (default) follows prefers-color-scheme.
 * - The choice is stored in localStorage and, on *.jafari.tech, in a
 *   first-party cookie scoped to `.jafari.tech`, so it carries over between
 *   subdomains. The cookie holds only "light" or "dark" and nothing else.
 */
export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'jafari-theme';
export const THEME_COOKIE = 'jafari-theme';
export const ROOT_DOMAIN = 'jafari.tech';

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'system' || value === 'light' || value === 'dark';
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=(light|dark)`));
  return match ? match[1]! : null;
}

export function getThemePreference(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isThemePreference(stored)) return stored;
  } catch {
    // Storage can be unavailable (privacy mode); fall through to the cookie.
  }
  const cookie = readCookie(THEME_COOKIE);
  return isThemePreference(cookie) ? cookie : 'system';
}

export function resolveTheme(preference: ThemePreference): ResolvedTheme {
  if (preference !== 'system') return preference;
  if (typeof window === 'undefined' || !window.matchMedia) return 'dark';
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export function applyTheme(theme: ResolvedTheme): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = theme;
}

export function setThemePreference(preference: ThemePreference): ResolvedTheme {
  const resolved = resolveTheme(preference);
  if (typeof window !== 'undefined') {
    try {
      if (preference === 'system') window.localStorage.removeItem(THEME_STORAGE_KEY);
      else window.localStorage.setItem(THEME_STORAGE_KEY, preference);
    } catch {
      // ignore unavailable storage
    }
    const host = window.location.hostname;
    const onRootDomain = host === ROOT_DOMAIN || host.endsWith(`.${ROOT_DOMAIN}`);
    const domain = onRootDomain ? `; domain=.${ROOT_DOMAIN}` : '';
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie =
      preference === 'system'
        ? `${THEME_COOKIE}=; path=/; max-age=0${domain}; SameSite=Lax${secure}`
        : `${THEME_COOKIE}=${preference}; path=/; max-age=31536000${domain}; SameSite=Lax${secure}`;
  }
  applyTheme(resolved);
  return resolved;
}

/**
 * Inline, render-blocking script for <head>: sets data-theme before first paint
 * so there is no flash of the wrong theme. Kept tiny and dependency-free.
 */
export const THEME_BOOT_SCRIPT = `(function(){try{var d=document.documentElement,p=null;try{p=localStorage.getItem('${THEME_STORAGE_KEY}')}catch(e){}if(p!=='light'&&p!=='dark'){var m=document.cookie.match(/(?:^|; )${THEME_COOKIE}=(light|dark)/);p=m?m[1]:null}if(p!=='light'&&p!=='dark'){p=window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}d.dataset.theme=p}catch(e){}})();`;
