import { useEffect, useRef, useState } from 'react';
import { LogoIcon } from './Icons';
import { authCardSpotlight } from '../utils/spotlight';
import NetworkBackground from './NetworkBackground';
import ThemeToggle from './ThemeToggle';

const QUOTES = [
  'Deep work is the superpower of the 21st century.',
  'Small sessions, compounded daily.',
  'Focus is a skill. Train it.',
  'What gets measured gets managed.',
  'Discipline is choosing what you want most over what you want now.',
  'The expert in anything was once a beginner.',
];

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));


/* Rotating quotes — cross-fade every ~7s, progress line, pause on hover */
export const AuthQuotes = () => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion() || paused) return undefined;
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % QUOTES.length);
    }, 7000);
    return () => clearInterval(id);
  }, [paused]);

  return (
    <div
      className={`auth-quotes${paused ? ' paused' : ''}`}
      aria-hidden="true"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {QUOTES.map((quote, i) => (
        <blockquote
          key={quote}
          className={`auth-quote ${i === index ? 'active' : ''}`}
        >
          {quote}
        </blockquote>
      ))}
      <div className="auth-quote-progress">
        <div key={index} className="auth-quote-progress-fill" />
      </div>
    </div>
  );
};

/* Floating product-preview cards — decorative, tilt toward pointer */
export const AuthPreviewCluster = () => {
  const layerRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const tilts = layerRef.current
      ? Array.from(layerRef.current.querySelectorAll('.ap-tilt'))
      : [];
    if (!tilts.length) return undefined;
    const onMove = (e) => {
      for (const el of tilts) {
        const rect = el.getBoundingClientRect();
        const nx = clamp((e.clientX - (rect.left + rect.width / 2)) / 220, -1, 1);
        const ny = clamp((e.clientY - (rect.top + rect.height / 2)) / 220, -1, 1);
        el.style.transform = `rotateX(${(ny * 5).toFixed(2)}deg) rotateY(${(nx * 5).toFixed(2)}deg)`;
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const bars = [46, 72, 58, 84, 64, 92, 76];

  return (
    <div className="auth-preview-layer" ref={layerRef} aria-hidden="true">
      <div className="ap-item ap-item-1">
        <div className="ap-tilt">
          <div className="ap-card ap-timer">
            <svg className="ap-ring" width="56" height="56" viewBox="0 0 56 56">
              <circle cx="28" cy="28" r="24" fill="none" stroke="rgba(148, 163, 184, 0.3)" strokeWidth="5" />
              <circle
                className="ap-ring-fg"
                cx="28"
                cy="28"
                r="24"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray="150.8"
              />
            </svg>
            <div className="ap-timer-meta">
              <span className="ap-time tnum">25:00</span>
              <span className="ap-sub">Deep Work</span>
            </div>
          </div>
        </div>
      </div>

      <div className="ap-item ap-item-2">
        <div className="ap-tilt">
          <div className="ap-card ap-chart">
            <span className="ap-card-label">This week</span>
            <div className="ap-bars">
              {bars.map((h, i) => (
                <i
                  key={i}
                  className="ap-bar"
                  style={{ height: `${h}%`, animationDelay: `${-i * 0.45}s` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="ap-item ap-item-3">
        <div className="ap-tilt">
          <div className="ap-card ap-chips">
            <span className="ap-chip">
              Focus Score <b className="tnum">92</b> <span className="ap-up">↑</span>
            </span>
            <span className="ap-chip">Streak <b className="tnum">14</b> days</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* Shared layout shell for secondary auth pages (forgot/reset password) */
export const AuthShell = ({
  pulse = null,
  heroTitle,
  heroSubtitle,
  cardTitle,
  cardSubtitle,
  children,
}) => (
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
          <h2>{heroTitle}</h2>
          <p>{heroSubtitle}</p>
          <AuthQuotes />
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
          <h1 className="auth-title-modern">{cardTitle}</h1>
          {cardSubtitle ? (
            <p className="auth-subtitle-modern">{cardSubtitle}</p>
          ) : null}
        </div>
        {children}
      </div>
    </div>
  </div>
);

/* Ambient drifting glows + neural canvas + floating preview layer.
   pulse prop: { type: 'typing' | 'error' | 'success', ts } | null — retriggers on each new object */
const AuthBackground = ({ pulse = null }) => {
  const pulseRef = useRef(pulse);

  useEffect(() => {
    pulseRef.current = pulse;
  }, [pulse]);

  return (
    <>
      <div className="auth-backdrop" aria-hidden="true">
        <span className="auth-glow auth-glow-1" />
        <span className="auth-glow auth-glow-2" />
        <span className="auth-glow auth-glow-3" />
        <NetworkBackground pulseRef={pulseRef} />
      </div>
      <AuthPreviewCluster />
    </>
  );
};

export default AuthBackground;
