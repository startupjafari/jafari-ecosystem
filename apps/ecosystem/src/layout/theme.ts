let themeOverride: string | undefined;
export function setThemeOverride(value: string | undefined) {
  themeOverride = value;
}
export function readThemePreference() {
  if (themeOverride) return themeOverride;
  try {
    const stored = localStorage.getItem('jafari-theme');
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  } catch {
    return 'system';
  }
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
export const serverThemePreference = () => 'system';
