import { Link, useLocation } from 'react-router-dom';
import { LogoIcon } from './Icons';

const Navbar = ({ user, onToggleSidebar }) => {
  const location = useLocation();
  const isAuthPage = ['/login', '/register'].includes(location.pathname);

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

          <Link to="/dashboard" className="navbar-brand">
            <span className="navbar-logo-mark">
              <LogoIcon size={22} />
            </span>
            <span className="brand-text">FocusNexa</span>
          </Link>
        </div>

        <div className="navbar-actions">
          <Link to="/profile" className="navbar-user-pill" title={user?.email || 'Profile'}>
            <div className="user-avatar-sm">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="navbar-user-meta">
              <span className="navbar-user-name">{user?.name || 'User'}</span>
              <span className="navbar-user-role">Workspace</span>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
