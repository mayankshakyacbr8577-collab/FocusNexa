import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import { AuthShell } from '../components/AuthBackground';

const RESEND_COOLDOWN = 30;

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [pulse, setPulse] = useState(null);
  const pulseTimer = useRef(null);

  useEffect(
    () => () => {
      clearTimeout(pulseTimer.current);
    },
    []
  );

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const id = setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  const flashPulse = (type, ms = 900) => {
    setPulse({ type, ts: Date.now() });
    clearTimeout(pulseTimer.current);
    pulseTimer.current = setTimeout(() => setPulse(null), ms);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.forgotPassword(email);
      setMessage(
        response?.message ||
          'If an account exists for this email, a reset link has been sent. It expires in 15 minutes.'
      );
      setSent(true);
      setCooldown(RESEND_COOLDOWN);
      flashPulse('success', 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
      flashPulse('error', 1500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      pulse={pulse}
      heroTitle={
        <>
          Forgot your <span className="gradient-text">password?</span>
        </>
      }
      heroSubtitle="No worries — we'll email you a secure link to reset it in a minute."
      cardTitle="Reset password"
      cardSubtitle="Enter your account email and we'll send you a reset link"
    >
      {sent ? (
        <div className="auth-sent-state">
          <div className="alert alert-success-modern" role="status">
            {message}
          </div>
          <p className="auth-sent-note">
            Didn't get it? Check your spam folder, or resend the link.
          </p>
          <button
            type="button"
            className="btn btn-primary-modern btn-block-modern"
            onClick={handleSubmit}
            disabled={loading || cooldown > 0}
          >
            {cooldown > 0 ? `Resend link in ${cooldown}s` : 'Resend reset link'}
          </button>
          <div className="auth-footer-modern">
            <p>
              Remembered it? <Link to="/login" className="auth-link-modern">Back to sign in</Link>
            </p>
          </div>
        </div>
      ) : (
        <form className="auth-form-modern" onSubmit={handleSubmit}>
          {error && (
            <div className="alert alert-error-modern" role="alert" aria-live="assertive">
              {error}
            </div>
          )}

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
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                flashPulse('typing', 400);
              }}
              autoComplete="email"
              required
            />
          </div>

          <button
            type="submit"
            className={`btn btn-primary-modern btn-block-modern ${loading ? 'btn-loading' : ''}`}
            disabled={loading}
          >
            {loading ? '' : 'Send reset link'}
          </button>

          <div className="auth-footer-modern">
            <p>
              Remembered it? <Link to="/login" className="auth-link-modern">Back to sign in</Link>
            </p>
          </div>
        </form>
      )}
    </AuthShell>
  );
};

export default ForgotPassword;
