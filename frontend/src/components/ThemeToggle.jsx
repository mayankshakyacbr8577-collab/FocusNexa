import { useEffect, useRef, useState } from 'react';
import { Sun, Moon, Monitor, Check } from 'lucide-react';
import { getThemePreference, setThemePreference, THEME_EVENT } from '../utils/theme';

const OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

const ThemeToggle = ({ floating = false }) => {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(getThemePreference);
  const wrapRef = useRef(null);

  useEffect(() => {
    const sync = () => setTheme(getThemePreference());
    window.addEventListener(THEME_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(THEME_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const ActiveIcon = OPTIONS.find((o) => o.value === theme)?.icon || Monitor;

  return (
    <div className={`theme-toggle-wrap ${floating ? 'theme-toggle-floating' : ''}`} ref={wrapRef}>
      <button
        type="button"
        className="theme-toggle-btn"
        aria-label="Toggle theme"
        aria-haspopup="menu"
        aria-expanded={open}
        title="Theme"
        onClick={() => setOpen((v) => !v)}
      >
        <ActiveIcon size={17} strokeWidth={1.8} />
      </button>
      {open && (
        <div className="theme-menu glass-strong" role="menu" aria-label="Theme">
          {OPTIONS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="menuitemradio"
              aria-checked={theme === value}
              className={`theme-menu-item ${theme === value ? 'active' : ''}`}
              onClick={() => {
                setThemePreference(value);
                setOpen(false);
              }}
            >
              <Icon size={15} strokeWidth={1.8} />
              <span>{label}</span>
              {theme === value && <Check size={14} strokeWidth={2.2} className="theme-menu-check" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ThemeToggle;
