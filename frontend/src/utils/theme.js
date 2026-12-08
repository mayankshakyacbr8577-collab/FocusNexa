export const THEME_KEY = 'focusnexa_settings';
export const THEME_EVENT = 'focusnexa:theme-change';

export const getThemePreference = () => {
  try {
    const settings = JSON.parse(localStorage.getItem(THEME_KEY) || '{}');
    return ['light', 'dark', 'system'].includes(settings.theme) ? settings.theme : 'system';
  } catch {
    return 'system';
  }
};

export const applyTheme = (theme) => {
  const root = document.documentElement;
  root.classList.add('theme-switching');
  if (theme === 'light' || theme === 'dark') {
    root.dataset.theme = theme;
  } else {
    delete root.dataset.theme;
  }
  window.setTimeout(() => root.classList.remove('theme-switching'), 280);
};

export const setThemePreference = (theme) => {
  try {
    const settings = JSON.parse(localStorage.getItem(THEME_KEY) || '{}');
    localStorage.setItem(THEME_KEY, JSON.stringify({ ...settings, theme }));
  } catch {
    localStorage.setItem(THEME_KEY, JSON.stringify({ theme }));
  }
  applyTheme(theme);
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { theme } }));
};

/* Follows prefers-color-scheme live while preference is "system" */
export const initSystemThemeListener = () => {
  const mq = window.matchMedia('(prefers-color-scheme: light)');
  mq.addEventListener('change', () => {
    if (getThemePreference() === 'system') {
      applyTheme('system');
    }
  });
};
