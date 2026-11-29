import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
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
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const response = await authAPI.register(
        formData.name,
        formData.email,
        formData.password
      );
      login(response, response.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-modern">
      <div className="auth-left">
        <div className="auth-brand-large">
          <span className="brand-icon-large">🎯</span>
          <span className="brand-text-large">FocusNexa</span>
        </div>
        <div className="auth-visual">
          <div className="auth-visual-card">
            <div className="auth-visual-stat">
              <span className="auth-visual-number">100%</span>
              <span className="auth-visual-label">Focused Study</span>
            </div>
            <div className="auth-visual-progress">
              <div className="auth-visual-bar" style={{ width: '90%' }}></div>
            </div>
          </div>
          <div className="auth-visual-card">
            <div className="auth-visual-stat">
              <span className="auth-visual-number">AI</span>
              <span className="auth-visual-label">Smart Study Plans</span>
            </div>
            <div className="auth-visual-progress">
              <div className="auth-visual-bar" style={{ width: '80%' }}></div>
            </div>
          </div>
        </div>
        <p className="auth-tagline">Organize topics, track sessions, and achieve your goals</p>
      </div>

      <div className="auth-right">
        <div className="auth-container-modern">
          <div className="auth-header-modern">
            <h1 className="auth-title-modern">Create Account</h1>
            <p className="auth-subtitle-modern">Start your learning journey with FocusNexa</p>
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
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group-modern">
              <label className="form-label-modern" htmlFor="password">
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                className="form-control-modern"
                placeholder="At least 6 characters"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group-modern">
              <label className="form-label-modern" htmlFor="confirmPassword">
                Confirm Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                className="form-control-modern"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary-modern btn-block-modern" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>

            <div className="auth-divider-modern">
              <span>or</span>
            </div>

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
