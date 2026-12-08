import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { LogoIcon, EyeIcon, EyeOffIcon, ChartIcon, CheckCircleIcon, SparklesIcon } from '../components/Icons';
import AuthBackground, { AuthQuotes } from '../components/AuthBackground';
import ThemeToggle from '../components/ThemeToggle';
import { authCardSpotlight } from '../utils/spotlight';
import { resolveAuthRedirect } from '../utils/routes';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [pulse, setPulse] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const pulseTimer = useRef(null);
  const redirectTimer = useRef(null);

  useEffect(() => () => {
    clearTimeout(pulseTimer.current);
    clearTimeout(redirectTimer.current);
  }, []);

  const flashPulse = (type, ms = 900) => {
    setPulse({ type, ts: Date.now() });
    clearTimeout(pulseTimer.current);
    pulseTimer.current = setTimeout(() => setPulse(null), ms);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    flashPulse('typing', 400);
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      flashPulse('error', 1500);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      flashPulse('error', 1500);
      return;
    }

    setLoading(true);

    try {
      const response = await authAPI.register(
        formData.name,
        formData.email,
        formData.password
      );
      setPulse({ type: 'success', ts: Date.now() });
      // Set auth state and navigate in the same tick so the route tree never
      // renders an authenticated user on a public path (avoids the 404 flash)
      redirectTimer.current = setTimeout(() => {
        login(response, response.token);
        navigate(resolveAuthRedirect(location.state?.from), { replace: true });
      }, 650);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
      flashPulse('error', 1500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-modern">
      <AuthBackground pulse={pulse} />
      <ThemeToggle floating />
      <div className="auth-left">
        <div className="auth-left-inner">
          <div className="auth-brand-large">
            <span className="auth-logo-badge">
              <LogoIcon size={28} />
            </span>
            <span className="brand-text-large">FocusNexa</span>
          </div>

          <div className="auth-hero-copy">
            <h2>Build consistent habits, <span className="gradient-text">measured daily.</span></h2>
            <p>
              Set structured goals, track every focus block, and get weekly performance reports in one workspace.
            </p>
            <AuthQuotes />
          </div>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <span className="auth-feature-icon"><ChartIcon size={18} /></span>
              <div>
                <strong>Real-Time Analytics</strong>
                <span>Daily, weekly, and topic-level study insights</span>
              </div>
            </div>
            <div className="auth-feature-item">
              <span className="auth-feature-icon"><CheckCircleIcon size={18} /></span>
              <div>
                <strong>Milestone Management</strong>
                <span>Track completion against your target hours</span>
              </div>
            </div>
            <div className="auth-feature-item">
              <span className="auth-feature-icon"><SparklesIcon size={18} /></span>
              <div>
                <strong>Chrome Extension Ready</strong>
                <span>Sync browser focus sessions right after sign-in</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-container-modern" onPointerMove={authCardSpotlight}>
          <div className="auth-mobile-brand">
            <LogoIcon size={24} />
            <span>FocusNexa</span>
          </div>

          <div className="auth-header-modern">
            <h1 className="auth-title-modern">Create account</h1>
            <p className="auth-subtitle-modern">Set up your FocusNexa workspace</p>
          </div>

          <form className="auth-form-modern" onSubmit={handleSubmit}>
            {error && <div className="alert alert-error-modern">{error}</div>}

            <div className="form-group-modern">
              <label className="form-label-modern" htmlFor="name">
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                className="form-control-modern"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>

            <div className="form-group-modern">
              <label className="form-label-modern" htmlFor="email">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                className="form-control-modern"
                placeholder="name@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group-modern">
              <label className="form-label-modern" htmlFor="password">
                Password
              </label>
              <div className="password-input-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  className="form-control-modern password-input"
                  placeholder="At least 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                </button>
              </div>
            </div>

            <div className="form-group-modern">
              <label className="form-label-modern" htmlFor="confirmPassword">
                Confirm Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                id="confirmPassword"
                name="confirmPassword"
                className="form-control-modern"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
            </div>

            <button
              type="submit"
              className={`btn btn-primary-modern btn-block-modern ${loading ? 'btn-loading' : ''}`}
              disabled={loading}
            >
              {loading ? '' : 'Create Account'}
            </button>

            <div className="auth-footer-modern">
              <p>
                Already have an account? <Link to="/login" className="auth-link-modern">Sign in</Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
