export type ThemePreference = 'system' | 'dark' | 'light';
let themeOverride: ThemePreference | undefined;
export function setThemeOverride(value: ThemePreference | undefined) {
  themeOverride = value;
}
export function readThemePreference(): ThemePreference {
  if (themeOverride) return themeOverride;
  try {
    const stored = localStorage.getItem('jafari-theme');
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  } catch {
    return 'system';
  }
}
export function resolveTheme(preference: ThemePreference, systemLight: boolean) {
  return preference === 'system' ? (systemLight ? 'light' : 'dark') : preference;
}
export function subscribeThemePreference(listener: () => void) {
  const storageChanged = () => {
    themeOverride = undefined;
    listener();
  };
  window.addEventListener('storage', storageChanged);
  window.addEventListener('jafari-theme-change', listener);
  return () => {
    window.removeEventListener('storage', storageChanged);
    window.removeEventListener('jafari-theme-change', listener);
  };
}
export const serverThemePreference = (): ThemePreference => 'system';
