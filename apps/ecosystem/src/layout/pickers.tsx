import { useEffect, useSyncExternalStore } from 'react';
import { ChevronDown, Globe2, Monitor } from 'lucide-react';
import type { Copy } from '../content';
import { href, languageNames, locales, type Locale } from '../routing';
import {
  readThemePreference,
  serverThemePreference,
  setThemeOverride,
  subscribeThemePreference,
} from './theme';
export function LanguagePicker({ locale, page, t }: { locale: Locale; page: string; t: Copy }) {
  return (
    <label className="language-picker">
      <Globe2 size={15} aria-hidden="true" />
      <span className="sr-only">{t.nav.language}</span>
      <select
        value={locale}
        onChange={(e) => {
          const next = e.target.value as Locale;
          try {
            localStorage.setItem('jafari-language', next);
          } catch {
            /* Browser storage can be unavailable; navigation still works. */
          }
          location.assign(href(next, page) + location.search + location.hash);
        }}
      >
        {locales.map((l) => (
          <option value={l} lang={l === 'kz' ? 'kk' : l} key={l}>
            {languageNames[l]}
          </option>
        ))}
      </select>
      <ChevronDown size={12} aria-hidden="true" />
    </label>
  );
}
export function ThemePicker({ t }: { t: Copy }) {
  const theme = useSyncExternalStore(
    subscribeThemePreference,
    readThemePreference,
    serverThemePreference,
  );
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: light)');
    const apply = () => {
      document.documentElement.dataset.theme =
        theme === 'system' ? (mq.matches ? 'light' : 'dark') : theme;
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);
  return (
    <label className="theme-picker">
      <Monitor size={17} aria-hidden="true" />
      <span className="sr-only">{t.nav.theme}</span>
      <select
        value={theme}
        onChange={(e) => {
          const v = e.target.value;
          setThemeOverride(v);
          try {
            if (v === 'system') localStorage.removeItem('jafari-theme');
            else localStorage.setItem('jafari-theme', v);
          } catch {
            /* Preferences still work for this session without storage. */
          }
          window.dispatchEvent(new Event('jafari-theme-change'));
        }}
      >
        <option value="system">{t.nav.system}</option>
        <option value="dark">{t.nav.dark}</option>
        <option value="light">{t.nav.light}</option>
      </select>
    </label>
  );
}
