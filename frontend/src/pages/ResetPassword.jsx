import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { authAPI } from '../services/api';
import { AuthShell } from '../components/AuthBackground';
import { EyeIcon, EyeOffIcon, CheckCircleIcon } from '../components/Icons';

const STRENGTH_LABELS = ['', 'Weak', 'Medium', 'Strong'];

const getPasswordStrength = (pw) => {
  if (!pw) return 0;
  if (pw.length < 6) return 1;
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^a-zA-Z0-9]/.test(pw)) score += 1;
  if (score <= 2) return 1;
  if (score <= 4) return 2;
  return 3;
};

const ResetPassword = () => {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [invalidToken, setInvalidToken] = useState(false);
  const [pulse, setPulse] = useState(null);
  const navigate = useNavigate();
  const pulseTimer = useRef(null);
  const redirectTimer = useRef(null);

  const strength = getPasswordStrength(password);

  useEffect(
    () => () => {
      clearTimeout(pulseTimer.current);
      clearTimeout(redirectTimer.current);
    },
    []
  );

  const flashPulse = (type, ms = 900) => {
    setPulse({ type, ts: Date.now() });
    clearTimeout(pulseTimer.current);
    pulseTimer.current = setTimeout(() => setPulse(null), ms);
  };

  const handleChange = (e) => {
    if (e.target.id === 'password') setPassword(e.target.value);
    else setConfirmPassword(e.target.value);
    flashPulse('typing', 400);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      flashPulse('error', 1500);
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      flashPulse('error', 1500);
      return;
    }

    setLoading(true);
    try {
      await authAPI.resetPassword(token, password);
      setDone(true);
      flashPulse('success', 1500);
      redirectTimer.current = setTimeout(() => {
        navigate('/login', { replace: true });
      }, 3000);
    } catch (err) {
      const message = err.response?.data?.message || 'Password reset failed. Please try again.';
      setError(message);
      if (/invalid|expired/i.test(message)) setInvalidToken(true);
      flashPulse('error', 1500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <AuthShell
      pulse={pulse}
      heroTitle={
        <>
          Choose a <span className="gradient-text">new password.</span>
        </>
      }
      heroSubtitle="Almost there — set a strong password and you're back to deep work."
      cardTitle="Set new password"
      cardSubtitle="Your reset link is valid for one use"
    >
      {invalidToken ? (
        <div className="auth-sent-state">
          <div className="alert alert-error-modern" role="alert">
            This password reset link is invalid or has expired. Reset links expire after 15 minutes and can only be used once.
          </div>
          <Link to="/forgot-password" className="btn btn-primary-modern btn-block-modern">
            Request a new link
          </Link>
          <div className="auth-footer-modern">
            <p>
              <Link to="/login" className="auth-link-modern">Back to sign in</Link>
            </p>
          </div>
        </div>
      ) : done ? (
        <div className="auth-sent-state">
          <div className="alert alert-success-modern" role="status">
            Your password has been updated. Redirecting you to sign in…
          </div>
          <Link to="/login" className="btn btn-primary-modern btn-block-modern">
            Sign in now
          </Link>
        </div>
      ) : (
        <form className="auth-form-modern" onSubmit={handleSubmit}>
          {error && (
            <div className="alert alert-error-modern" role="alert" aria-live="assertive">
              {error}
            </div>
          )}

          <div className="form-group-modern">
            <label className="form-label-modern" htmlFor="password">
              New Password
            </label>
            <div className="password-input-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                className="form-control-modern password-input"
                placeholder="At least 6 characters"
                value={password}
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
            <div className="pw-strength" aria-hidden="true">
              <div className="pw-strength-track">
                <div className="pw-strength-fill" data-level={strength} />
              </div>
              <span className="pw-strength-label" data-level={strength}>
                {STRENGTH_LABELS[strength] || ''}
              </span>
            </div>
          </div>

          <div className="form-group-modern">
            <label className="form-label-modern" htmlFor="confirmPassword">
              Confirm Password
            </label>
            <div className="password-input-wrap">
              <input
                type={showConfirm ? 'text' : 'password'}
                id="confirmPassword"
                name="confirmPassword"
                className="form-control-modern password-input"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
              >
                {showConfirm ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className={`btn btn-primary-modern btn-block-modern ${loading ? 'btn-loading' : ''}`}
            disabled={loading}
          >
            {loading ? '' : 'Update password'}
          </button>

          <div className="auth-footer-modern">
            <p>
              <Link to="/login" className="auth-link-modern">Back to sign in</Link>
            </p>
          </div>
        </form>
      )}

    </AuthShell>
    {done && (
      <div className="auth-toast visible" role="status">
        <CheckCircleIcon size={16} />
        Password updated — taking you to sign in
      </div>
    )}
    </>
  );
};

export default ResetPassword;
