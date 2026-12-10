/**
 * CodeOn Ventures Theme Management System
 * Light is the default. Dark is used only after an explicit visitor choice.
 * Zero dependencies, accessible, cross-tab synced, FOUC-free.
 */
(function () {
  'use strict';
  const STORAGE_KEY = 'codeon-theme';
  const THEME_LIGHT = 'light';
  const THEME_DARK = 'dark';

  function getStoredTheme() {
    try { return localStorage.getItem(STORAGE_KEY) === THEME_DARK ? THEME_DARK : THEME_LIGHT; }
    catch (e) { return THEME_LIGHT; }
  }

  function setStoredTheme(theme) {
    try { localStorage.setItem(STORAGE_KEY, theme === THEME_DARK ? THEME_DARK : THEME_LIGHT); }
    catch (e) { /* Storage unavailable; update the current page anyway. */ }
  }

  function updateMetaThemeColor(theme) {
    const color = theme === THEME_DARK ? '#05070C' : '#F9F9F7';
    let meta = document.querySelector('meta[name="theme-color"]:not([media])');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', color);
  }

  function updateToggleButtons(theme) {
    const nextTheme = theme === THEME_DARK ? THEME_LIGHT : THEME_DARK;
    const currentLabel = theme === THEME_DARK ? 'Dark' : 'Light';
    const nextLabel = nextTheme === THEME_DARK ? 'Dark' : 'Light';
    document.querySelectorAll('.theme-toggle').forEach((btn) => {
      btn.setAttribute('data-theme-setting', theme);
      btn.setAttribute('aria-label', `Current theme: ${currentLabel}. Click to switch to ${nextLabel} mode.`);
      btn.setAttribute('title', `Theme: ${currentLabel} (Next: ${nextLabel})`);
      const textLabel = btn.querySelector('.theme-toggle-label');
      if (textLabel) textLabel.textContent = currentLabel;
    });
  }

  function applyTheme(theme, save = true) {
    const effective = theme === THEME_DARK ? THEME_DARK : THEME_LIGHT;
    document.documentElement.setAttribute('data-theme', effective);
    updateMetaThemeColor(effective);
    updateToggleButtons(effective);
    if (save) setStoredTheme(effective);
  }

  function cycleTheme() {
    applyTheme(getStoredTheme() === THEME_DARK ? THEME_LIGHT : THEME_DARK, true);
  }

  function init() {
    applyTheme(getStoredTheme(), false);
    document.querySelectorAll('.theme-toggle').forEach((btn) => {
      btn.removeEventListener('click', cycleTheme);
      btn.addEventListener('click', cycleTheme);
    });
    window.addEventListener('storage', (event) => {
      if (event.key === STORAGE_KEY) {
        applyTheme(event.newValue === THEME_DARK ? THEME_DARK : THEME_LIGHT, false);
      }
    });
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => document.documentElement.classList.remove('no-transitions'));
      });
    } else {
      setTimeout(() => document.documentElement.classList.remove('no-transitions'), 50);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.__CodeOnTheme = { get: getStoredTheme, set: applyTheme, cycle: cycleTheme, getEffective: getStoredTheme };
})();
