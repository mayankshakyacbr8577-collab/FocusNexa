import { NavLink, Link } from 'react-router-dom';
import {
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
  LogoutIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LogoIcon,
} from './Icons';

const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      { path: '/dashboard', icon: <DashboardIcon size={18} />, label: 'Dashboard' },
      { path: '/sessions', icon: <ClockIcon size={18} />, label: 'Study Sessions' },
    ],
  },
  {
    label: 'Workspace',
    items: [
      { path: '/topics', icon: <BookIcon size={18} />, label: 'Topics' },
      { path: '/goals', icon: <TargetIcon size={18} />, label: 'Goals' },
    ],
  },
  {
    label: 'Insights',
    items: [
      { path: '/analytics', icon: <ChartIcon size={18} />, label: 'Analytics' },
      { path: '/weekly-report', icon: <CalendarIcon size={18} />, label: 'Weekly Report' },
      { path: '/ai-insights', icon: <SparklesIcon size={18} />, label: 'AI Insights' },
      { path: '/study-plan', icon: <PlanIcon size={18} />, label: 'Smart Study Plan' },
    ],
  },
  {
    label: 'Account',
    items: [
      { path: '/profile', icon: <UserIcon size={18} />, label: 'Profile' },
      { path: '/settings', icon: <SettingsIcon size={18} />, label: 'Settings' },
    ],
  },
];

const Sidebar = ({ isOpen, isCollapsed, onToggleCollapse, onClose, onLogout, user }) => {
  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'open' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? 'open' : ''} ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <span className="sidebar-logo-mark">
              <LogoIcon size={20} />
            </span>
            {!isCollapsed && <span className="sidebar-brand-text">FocusNexa</span>}
          </div>
          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={onToggleCollapse}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRightIcon size={16} /> : <ChevronLeftIcon size={16} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label} className="sidebar-section">
              <div className="sidebar-section-label" aria-hidden={isCollapsed || undefined}>
                {section.label}
              </div>
              <ul className="sidebar-menu">
                {section.items.map((item) => (
                  <li key={item.path} className="sidebar-item">
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `sidebar-link ${isActive ? 'active' : ''}`
                      }
                      onClick={onClose}
                      title={isCollapsed ? item.label : undefined}
                    >
                      <span className="sidebar-icon">{item.icon}</span>
                      {!isCollapsed && <span className="sidebar-label">{item.label}</span>}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          {!isCollapsed && user && (
            <Link to="/profile" className="sidebar-user-card" onClick={onClose}>
              <div className="sidebar-user-avatar">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="sidebar-user-meta">
                <span className="sidebar-user-name">{user?.name || 'User'}</span>
                <span className="sidebar-user-plan">Free plan</span>
              </div>
            </Link>
          )}
          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={onLogout}
            title={isCollapsed ? 'Logout' : undefined}
          >
            <span className="sidebar-icon"><LogoutIcon size={18} /></span>
            {!isCollapsed && <span className="sidebar-label">Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
