import { useEffect, useState } from 'react';

/** Port of assets/theme.js - light is the default; dark only after an explicit choice. */
export type Theme = 'light' | 'dark';
const KEY = 'codeon-theme';
const listeners = new Set<(t: Theme) => void>();

export function getTheme(): Theme {
  try { return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'; } catch { return 'light'; }
}

export function applyTheme(theme: Theme, save = true) {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) { meta = document.createElement('meta'); meta.name = 'theme-color'; document.head.appendChild(meta); }
  meta.content = theme === 'dark' ? '#030A1F' : '#F9F9F7';
  if (save) { try { localStorage.setItem(KEY, theme); } catch { /* ignore */ } }
  listeners.forEach((l) => l(theme));
}

export function toggleTheme() { applyTheme(getTheme() === 'dark' ? 'light' : 'dark'); }

export function initTheme() {
  applyTheme(getTheme(), false);
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) applyTheme(e.newValue === 'dark' ? 'dark' : 'light', false);
  });
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove('no-transitions')));
}

export function useTheme(): Theme {
  const [theme, setTheme] = useState<Theme>(getTheme);
  useEffect(() => { listeners.add(setTheme); return () => { listeners.delete(setTheme); }; }, []);
  return theme;
}
