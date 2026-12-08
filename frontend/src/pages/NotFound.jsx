import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NetworkBackground from '../components/NetworkBackground';
import ThemeToggle from '../components/ThemeToggle';
import { LogoIcon } from '../components/Icons';

const NotFound = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const destination = isAuthenticated ? '/dashboard' : '/login';
  const destinationLabel = isAuthenticated ? 'Go to Dashboard' : 'Go to Login';

  return (
    <div className="nf-page">
      <div className="nf-bg" aria-hidden="true">
        <NetworkBackground />
      </div>
      <ThemeToggle floating />
      <div className="nf-card glass-strong">
        <span className="nf-brand">
          <LogoIcon size={20} />
          FocusNexa
        </span>
        <span className="nf-code gradient-text tnum">404</span>
        <h1 className="nf-title">Page not found</h1>
        <p className="nf-desc">
          The page you're looking for doesn't exist or may have been moved.
        </p>
        <div className="nf-actions">
          <Link to={destination} className="btn btn-primary-modern">
            {destinationLabel}
          </Link>
          <button type="button" className="btn lp-btn-glass" onClick={() => navigate(-1)}>
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
