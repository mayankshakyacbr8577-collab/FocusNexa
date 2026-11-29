import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { LogoIcon, EyeIcon, EyeOffIcon, ClockIcon, TargetIcon, SparklesIcon } from '../components/Icons';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    remember: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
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
      login(response, response.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-modern">
      <div className="auth-left">
        <div className="auth-left-inner">
          <div className="auth-brand-large">
            <span className="auth-logo-badge">
              <LogoIcon size={28} />
            </span>
            <span className="brand-text-large">FocusNexa</span>
          </div>

          <div className="auth-hero-copy">
            <h2>Deep work, measured clearly.</h2>
            <p>
              Organize study topics, track focused sessions, and turn daily effort into measurable progress.
            </p>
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
        <div className="auth-container-modern">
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
            </div>

            <button type="submit" className="btn btn-primary-modern btn-block-modern" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>

            <div className="auth-divider-modern">
              <span>or</span>
            </div>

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
