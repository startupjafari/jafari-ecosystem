import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  applyTheme,
  getThemePreference,
  isThemePreference,
  resolveTheme,
  ROOT_DOMAIN,
  setThemePreference,
  THEME_BOOT_SCRIPT,
  THEME_COOKIE,
  THEME_STORAGE_KEY,
} from '../../packages/shared-utils/src/theme';

/** The JSDOM instance vitest exposes in the jsdom environment (typed locally: no @types/jsdom). */
interface StoredCookie {
  key: string;
  value: string;
  domain: string | null;
  hostOnly: boolean | null;
  secure: boolean;
  sameSite: string;
  path: string | null;
}
interface JsdomHandle {
  reconfigure(options: { url?: string }): void;
  cookieJar: {
    getCookiesSync(url: string): StoredCookie[];
    removeAllCookiesSync(): void;
  };
}
const dom = (globalThis as unknown as { jsdom: JsdomHandle }).jsdom;
const DEFAULT_URL = window.location.href;

function goTo(url: string): void {
  dom.reconfigure({ url });
}

function systemPrefers(scheme: 'light' | 'dark'): void {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: query.includes('prefers-color-scheme: light') && scheme === 'light',
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
  );
}

/** Spy on every cookie string the code writes. */
function cookieWrites(): string[] {
  const writes: string[] = [];
  const descriptor = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie')!;
  vi.spyOn(document, 'cookie', 'set').mockImplementation((value: string) => {
    writes.push(value);
    descriptor.set!.call(document, value);
  });
  return writes;
}

function runBootScript(): string | undefined {
  delete document.documentElement.dataset.theme;
  new Function(THEME_BOOT_SCRIPT)();
  return document.documentElement.dataset.theme;
}

beforeEach(() => {
  goTo(DEFAULT_URL);
  window.localStorage.clear();
  dom.cookieJar.removeAllCookiesSync();
  delete document.documentElement.dataset.theme;
});

afterEach(() => {
  vi.restoreAllMocks();
  goTo(DEFAULT_URL);
  window.localStorage.clear();
  dom.cookieJar.removeAllCookiesSync();
});

describe('isThemePreference', () => {
  it('accepts only system, light and dark', () => {
    expect(['system', 'light', 'dark'].every(isThemePreference)).toBe(true);
    for (const value of ['', 'Dark', 'auto', null, undefined, 1, {}]) {
      expect(isThemePreference(value)).toBe(false);
    }
  });
});

describe('getThemePreference', () => {
  it('defaults to system', () => {
    expect(getThemePreference()).toBe('system');
  });

  it('reads the stored preference', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');
    expect(getThemePreference()).toBe('light');
  });

  it('ignores an invalid stored value and falls back to the cookie', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'purple');
    document.cookie = `${THEME_COOKIE}=dark; path=/`;
    expect(getThemePreference()).toBe('dark');
  });

  it('reads the cookie when storage is empty', () => {
    document.cookie = `${THEME_COOKIE}=light; path=/`;
    expect(getThemePreference()).toBe('light');
  });

  it('ignores a cookie with an unexpected value', () => {
    document.cookie = `${THEME_COOKIE}=<script>; path=/`;
    expect(getThemePreference()).toBe('system');
  });

  it('falls back to the cookie when localStorage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    document.cookie = `${THEME_COOKIE}=light; path=/`;
    expect(getThemePreference()).toBe('light');
  });

  it('on *.jafari.tech, a newer choice made on another subdomain (shared cookie) wins over a stale per-origin value', () => {
    // User picked "light" on jafari.tech earlier (localStorage of jafari.tech + cookie),
    // then "dark" on charts.jafari.tech (charts' localStorage + the shared .jafari.tech cookie).
    goTo('https://jafari.tech/');
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');
    document.cookie = `${THEME_COOKIE}=dark; path=/; domain=.${ROOT_DOMAIN}`;
    // Back on jafari.tech the latest choice must apply (ARCHITECTURE A9: the choice carries over).
    expect(getThemePreference()).toBe('dark');
  });
});

describe('resolveTheme', () => {
  it('returns explicit preferences unchanged', () => {
    expect(resolveTheme('light')).toBe('light');
    expect(resolveTheme('dark')).toBe('dark');
  });

  it('follows prefers-color-scheme for system', () => {
    systemPrefers('light');
    expect(resolveTheme('system')).toBe('light');
    vi.restoreAllMocks();
    systemPrefers('dark');
    expect(resolveTheme('system')).toBe('dark');
  });
});

describe('applyTheme', () => {
  it('sets html[data-theme]', () => {
    applyTheme('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    applyTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});

describe('setThemePreference', () => {
  it('stores the choice, applies it and returns the resolved theme', () => {
    expect(setThemePreference('light')).toBe('light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('system clears storage and the cookie, then follows the OS', () => {
    systemPrefers('light');
    setThemePreference('dark');
    expect(setThemePreference('system')).toBe('light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(document.cookie).not.toContain(`${THEME_COOKIE}=`);
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('the cookie holds only light or dark', () => {
    setThemePreference('dark');
    expect(document.cookie).toBe(`${THEME_COOKIE}=dark`);
  });

  it('on localhost the cookie has no domain attribute (host-only)', () => {
    const writes = cookieWrites();
    setThemePreference('light');
    expect(writes).toHaveLength(1);
    expect(writes[0]).not.toMatch(/domain=/i);
    expect(writes[0]).not.toMatch(/;\s*Secure/);
    expect(writes[0]).toMatch(/SameSite=Lax/);
    expect(writes[0]).toMatch(/max-age=31536000/);
    const [cookie] = dom.cookieJar.getCookiesSync('http://localhost/');
    expect(cookie?.hostOnly).toBe(true);
  });

  it('on a jafari.tech subdomain the cookie is scoped to .jafari.tech and Secure', () => {
    goTo('https://charts.jafari.tech/');
    const writes = cookieWrites();
    setThemePreference('light');
    expect(writes[0]).toMatch(/; domain=\.jafari\.tech/);
    expect(writes[0]).toMatch(/; Secure/);
    // Visible to every other site of the ecosystem…
    for (const host of ['jafari.tech', 'storage.jafari.tech', 'terminal.jafari.tech']) {
      const names = dom.cookieJar.getCookiesSync(`https://${host}/`).map((c) => c.key);
      expect(names, host).toContain(THEME_COOKIE);
    }
    // …and to nobody else.
    expect(dom.cookieJar.getCookiesSync('https://example.com/')).toHaveLength(0);
  });

  it('on the apex domain jafari.tech the cookie is scoped to .jafari.tech', () => {
    goTo('https://jafari.tech/');
    const writes = cookieWrites();
    setThemePreference('dark');
    expect(writes[0]).toMatch(/; domain=\.jafari\.tech/);
  });

  it('a look-alike host does not get the jafari.tech domain attribute', () => {
    goTo('https://notjafari.tech/');
    const writes = cookieWrites();
    setThemePreference('dark');
    expect(writes[0]).not.toMatch(/domain=/i);
  });

  it('system on jafari.tech expires the shared cookie with the same domain', () => {
    goTo('https://jafari.tech/');
    setThemePreference('light');
    const writes = cookieWrites();
    setThemePreference('system');
    expect(writes[0]).toMatch(/max-age=0/);
    expect(writes[0]).toMatch(/; domain=\.jafari\.tech/);
    expect(dom.cookieJar.getCookiesSync('https://charts.jafari.tech/')).toHaveLength(0);
  });

  it('survives unavailable storage', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(setThemePreference('light')).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(document.cookie).toContain(`${THEME_COOKIE}=light`);
  });
});

describe('THEME_BOOT_SCRIPT', () => {
  it('is small and self-contained', () => {
    expect(THEME_BOOT_SCRIPT.length).toBeLessThan(1024);
    expect(THEME_BOOT_SCRIPT).not.toMatch(/<\/script/i);
    expect(() => new Function(THEME_BOOT_SCRIPT)).not.toThrow();
  });

  it('applies the stored preference', () => {
    systemPrefers('dark');
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');
    expect(runBootScript()).toBe('light');
  });

  it('applies the cookie when nothing is stored', () => {
    systemPrefers('dark');
    document.cookie = `${THEME_COOKIE}=light; path=/`;
    expect(runBootScript()).toBe('light');
  });

  it('follows the system preference when nothing is stored', () => {
    systemPrefers('light');
    expect(runBootScript()).toBe('light');
    vi.restoreAllMocks();
    systemPrefers('dark');
    expect(runBootScript()).toBe('dark');
  });

  it('defaults to dark without matchMedia', () => {
    const original = window.matchMedia;
    // @ts-expect-error -- simulate a browser without matchMedia
    window.matchMedia = undefined;
    try {
      expect(runBootScript()).toBe('dark');
    } finally {
      window.matchMedia = original;
    }
  });

  it('ignores invalid stored values', () => {
    systemPrefers('light');
    window.localStorage.setItem(THEME_STORAGE_KEY, 'system');
    expect(runBootScript()).toBe('light');
  });

  it('still applies the cookie when localStorage throws', () => {
    systemPrefers('dark');
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    document.cookie = `${THEME_COOKIE}=light; path=/`;
    expect(runBootScript()).toBe('light');
  });

  it('agrees with getThemePreference/resolveTheme', () => {
    const cases: [string | null, string | null, 'light' | 'dark'][] = [
      [null, null, 'dark'],
      [null, null, 'light'],
      ['light', null, 'dark'],
      ['dark', 'light', 'light'],
      [null, 'dark', 'light'],
      ['bogus', 'light', 'dark'],
    ];
    for (const [stored, cookie, system] of cases) {
      window.localStorage.clear();
      dom.cookieJar.removeAllCookiesSync();
      vi.restoreAllMocks();
      systemPrefers(system);
      if (stored) window.localStorage.setItem(THEME_STORAGE_KEY, stored);
      if (cookie) document.cookie = `${THEME_COOKIE}=${cookie}; path=/`;
      const expected = resolveTheme(getThemePreference());
      expect(runBootScript(), `stored=${stored} cookie=${cookie} system=${system}`).toBe(expected);
    }
  });

  it('on *.jafari.tech, a newer choice made on another subdomain (shared cookie) wins at first paint', () => {
    goTo('https://jafari.tech/');
    systemPrefers('dark');
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light'); // stale, from an earlier visit
    document.cookie = `${THEME_COOKIE}=dark; path=/; domain=.${ROOT_DOMAIN}`; // set later on charts
    expect(runBootScript()).toBe('dark');
  });
});
