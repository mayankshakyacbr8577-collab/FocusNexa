import { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LogoIcon,
  DashboardIcon,
  ClockIcon,
  BookIcon,
  TargetIcon,
  ChartIcon,
  CalendarIcon,
  SparklesIcon,
  PlanIcon,
  UserIcon,
  SettingsIcon,
} from './Icons';
import ThemeToggle from './ThemeToggle';

const SearchIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-4.3-4.3" />
  </svg>
);

const BellIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.7 21a2 2 0 0 1-3.4 0" />
  </svg>
);

const PAGES = [
  { label: 'Dashboard', path: '/dashboard', icon: DashboardIcon },
  { label: 'Study Sessions', path: '/sessions', icon: ClockIcon },
  { label: 'Topics', path: '/topics', icon: BookIcon },
  { label: 'Goals', path: '/goals', icon: TargetIcon },
  { label: 'Analytics', path: '/analytics', icon: ChartIcon },
  { label: 'Weekly Report', path: '/weekly-report', icon: CalendarIcon },
  { label: 'AI Insights', path: '/ai-insights', icon: SparklesIcon },
  { label: 'Study Plan', path: '/study-plan', icon: PlanIcon },
  { label: 'Profile', path: '/profile', icon: UserIcon },
  { label: 'Settings', path: '/settings', icon: SettingsIcon },
];

const CommandPalette = ({ onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PAGES;
    return PAGES.filter((p) => p.label.toLowerCase().includes(q));
  }, [query]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const go = (path) => {
    onClose();
    navigate(path);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[activeIndex]) go(filtered[activeIndex].path);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  useEffect(() => {
    const el = listRef.current?.children[activeIndex];
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  return (
    <div className="command-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="command-palette" role="dialog" aria-modal="true" aria-label="Command palette">
        <div className="command-input-wrap">
          <SearchIcon size={16} />
          <input
            ref={inputRef}
            className="command-input"
            placeholder="Search pages…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            aria-label="Search pages"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-list"
            aria-activedescendant={filtered[activeIndex] ? `cmd-${filtered[activeIndex].path}` : undefined}
          />
          <kbd>esc</kbd>
        </div>
        <div className="command-list" id="command-list" ref={listRef} role="listbox">
          {filtered.length === 0 && (
            <div className="command-empty">No pages match “{query}”.</div>
          )}
          {filtered.map((page, i) => {
            const Icon = page.icon;
            return (
              <button
                key={page.path}
                id={`cmd-${page.path}`}
                type="button"
                role="option"
                aria-selected={i === activeIndex}
                className={`command-item ${i === activeIndex ? 'active' : ''}`}
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => go(page.path)}
              >
                <span className="command-icon"><Icon size={16} /></span>
                {page.label}
              </button>
            );
          })}
        </div>
        <div className="command-footer">
          <span><kbd>↑↓</kbd> navigate</span>
          <span><kbd>↵</kbd> open</span>
          <span><kbd>esc</kbd> close</span>
        </div>
      </div>
    </div>
  );
};

const Navbar = ({ user, onToggleSidebar, onLogout }) => {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const menuRef = useRef(null);

  const isAuthPage = ['/login', '/register', '/'].includes(location.pathname);

  const currentPage = PAGES.find((p) => p.path === location.pathname)?.label || 'FocusNexa';

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setPaletteOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  if (isAuthPage) return null;

  return (
    <header className="navbar">
      <div className="navbar-content">
        <div className="navbar-left">
          <button
            type="button"
            className="btn-icon mobile-menu-btn"
            onClick={onToggleSidebar}
            aria-label="Toggle navigation"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 12h18M3 6h18M3 18h18" />
            </svg>
          </button>

          {/* Logo lives in the sidebar on desktop; the navbar shows the page title.
              On mobile (sidebar off-canvas) the brand returns here. */}
          <span className="navbar-brand navbar-brand-mobile" aria-hidden="true">
            <span className="navbar-logo-mark">
              <LogoIcon size={22} />
            </span>
            <span className="brand-text">FocusNexa</span>
          </span>
          <span className="navbar-page-title">{currentPage}</span>
        </div>

        <div className="navbar-actions">
          <button
            type="button"
            className="navbar-search"
            onClick={() => setPaletteOpen(true)}
            aria-label="Open command palette"
            aria-keyshortcuts="Control+K Meta+K"
          >
            <SearchIcon size={15} />
            <span>Search</span>
            <kbd>⌘K</kbd>
          </button>

          <ThemeToggle />

          <button type="button" className="navbar-icon-btn" aria-label="Notifications">
            <BellIcon />
            <span className="dot" aria-hidden="true" />
          </button>

          <div className="navbar-user-wrap" ref={menuRef}>
            <button
              type="button"
              className="navbar-user-pill"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Account menu"
            >
              <div className="user-avatar-sm">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="navbar-user-meta">
                <span className="navbar-user-name">{user?.name || 'User'}</span>
                <span className="navbar-user-role">Workspace</span>
              </div>
            </button>

            <div className={`navbar-menu ${menuOpen ? 'open' : ''}`} role="menu">
              <div className="navbar-user">
                <div className="user-avatar">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="user-info">
                  <span className="user-name">{user?.name || 'User'}</span>
                  <span className="user-email">{user?.email || ''}</span>
                </div>
              </div>
              <Link to="/profile" className="navbar-menu-item" role="menuitem" onClick={() => setMenuOpen(false)}>
                Profile
              </Link>
              <Link to="/settings" className="navbar-menu-item" role="menuitem" onClick={() => setMenuOpen(false)}>
                Settings
              </Link>
              <button
                type="button"
                className="navbar-menu-item"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onLogout?.();
                }}
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </div>

      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} />}
    </header>
  );
};

export default Navbar;
