import { useEffect, useId, useSyncExternalStore } from 'react';
import { ChevronDown, Globe2, Monitor, Moon, Sun } from 'lucide-react';
import type { Copy } from '../content';
import { href, languageNames, locales, type Locale } from '../routing';
import { transitionTheme } from '../motion';
import {
  readThemePreference,
  resolveTheme,
  serverThemePreference,
  setThemeOverride,
  subscribeThemePreference,
  type ThemePreference,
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
      <ChevronDown className="language-chevron" size={13} aria-hidden="true" />
    </label>
  );
}

const themeIcons = { system: Monitor, dark: Moon, light: Sun } as const;

/** Segmented System / Dark / Light control; a change reveals the new theme as a growing circle. */
export function ThemePicker({ t, labeled = false }: { t: Copy; labeled?: boolean }) {
  const name = useId();
  const theme = useSyncExternalStore(
    subscribeThemePreference,
    readThemePreference,
    serverThemePreference,
  );
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: light)');
    const apply = () => {
      document.documentElement.dataset.theme = resolveTheme(theme, mq.matches);
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);
  const choose = (value: ThemePreference, origin: Element | null) => {
    transitionTheme(() => {
      setThemeOverride(value);
      try {
        if (value === 'system') localStorage.removeItem('jafari-theme');
        else localStorage.setItem('jafari-theme', value);
      } catch {
        /* Preferences still work for this session without storage. */
      }
      document.documentElement.dataset.theme = resolveTheme(
        value,
        matchMedia('(prefers-color-scheme: light)').matches,
      );
      window.dispatchEvent(new Event('jafari-theme-change'));
    }, origin);
  };
  return (
    <fieldset className={labeled ? 'theme-picker is-labeled' : 'theme-picker'} data-value={theme}>
      <legend className="sr-only">{t.nav.theme}</legend>
      <span className="theme-thumb" aria-hidden="true" />
      {(['system', 'dark', 'light'] as const).map((value) => {
        const Icon = themeIcons[value];
        return (
          <label key={value} className="theme-option" title={t.nav[value]}>
            <input
              type="radio"
              name={name}
              value={value}
              checked={theme === value}
              onChange={(e) => choose(value, e.currentTarget.parentElement)}
            />
            <Icon size={15} aria-hidden="true" />
            <span className={labeled ? 'theme-option-text' : 'sr-only'}>{t.nav[value]}</span>
          </label>
        );
      })}
    </fieldset>
  );
}
