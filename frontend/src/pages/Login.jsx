import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { LogoIcon, EyeIcon, EyeOffIcon, ClockIcon, TargetIcon, SparklesIcon } from '../components/Icons';
import AuthBackground, { AuthQuotes } from '../components/AuthBackground';
import ThemeToggle from '../components/ThemeToggle';
import { authCardSpotlight } from '../utils/spotlight';
import { resolveAuthRedirect } from '../utils/routes';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    remember: false,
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
    const { name, value, type, checked } = e.target;
    if (type !== 'checkbox') flashPulse('typing', 400);
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.login(formData.email, formData.password);
      setPulse({ type: 'success', ts: Date.now() });
      // Set auth state and navigate in the same tick so the route tree never
      // renders an authenticated user on a public path (avoids the 404 flash)
      redirectTimer.current = setTimeout(() => {
        login(response, response.token);
        navigate(resolveAuthRedirect(location.state?.from), { replace: true });
      }, 650);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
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
            <h2>Deep work, <span className="gradient-text">measured clearly.</span></h2>
            <p>
              Organize study topics, track focused sessions, and turn daily effort into measurable progress.
            </p>
            <AuthQuotes />
          </div>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <span className="auth-feature-icon"><ClockIcon size={18} /></span>
              <div>
                <strong>Precision Session Timer</strong>
                <span>Log deep-work blocks and review daily trends</span>
              </div>
            </div>
            <div className="auth-feature-item">
              <span className="auth-feature-icon"><TargetIcon size={18} /></span>
              <div>
                <strong>Goal & Topic Tracking</strong>
                <span>Break large subjects into structured milestones</span>
              </div>
            </div>
            <div className="auth-feature-item">
              <span className="auth-feature-icon"><SparklesIcon size={18} /></span>
              <div>
                <strong>AI Study Insights</strong>
                <span>Personalized recommendations & study plans</span>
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
            <h1 className="auth-title-modern">Welcome back</h1>
            <p className="auth-subtitle-modern">Sign in to your FocusNexa workspace</p>
          </div>

          <form className="auth-form-modern" onSubmit={handleSubmit}>
            {error && <div className="alert alert-error-modern">{error}</div>}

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
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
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

            <div className="form-options-modern">
              <label className="form-checkbox-modern">
                <input
                  type="checkbox"
                  name="remember"
                  checked={formData.remember}
                  onChange={handleChange}
                />
                <span>Keep me signed in</span>
              </label>
              <Link to="/forgot-password" className="forgot-link">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              className={`btn btn-primary-modern btn-block-modern ${loading ? 'btn-loading' : ''}`}
              disabled={loading}
            >
              {loading ? '' : 'Sign In'}
            </button>

            <div className="auth-footer-modern">
              <p>
                New to FocusNexa? <Link to="/register" className="auth-link-modern">Create an account</Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
