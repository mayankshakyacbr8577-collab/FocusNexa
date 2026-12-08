import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import NetworkBackground from '../components/NetworkBackground';
import ThemeToggle from '../components/ThemeToggle';
import {
  LogoIcon,
  SparklesIcon,
  ChartIcon,
  TargetIcon,
  ClockIcon,
  BookIcon,
  CalendarIcon,
  CheckCircleIcon,
} from '../components/Icons';
import { authCardSpotlight } from '../utils/spotlight';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const FEATURES = [
  {
    icon: <ChartIcon size={20} />,
    title: 'Smart Analytics',
    desc: 'Track study time, sessions and progress with clear charts and weekly reports.',
  },
  {
    icon: <TargetIcon size={20} />,
    title: 'Goal Management',
    desc: 'Set targets, break them into milestones and watch progress fill in.',
  },
  {
    icon: <ClockIcon size={20} />,
    title: 'Focus Timer',
    desc: 'Structured deep-work sessions with a calm timer built for consistency.',
  },
  {
    icon: <BookIcon size={20} />,
    title: 'Topic Tracking',
    desc: 'Organize subjects and subtopics and see exactly where your hours go.',
  },
  {
    icon: <SparklesIcon size={20} />,
    title: 'AI Insights',
    desc: 'Personalized recommendations and study plans generated for you.',
  },
  {
    icon: <CalendarIcon size={20} />,
    title: 'Weekly Reports',
    desc: 'Compare week over week and spot the habits that actually move the needle.',
  },
];

const STEPS = [
  {
    title: 'Plan your study',
    desc: 'Create topics, set goals and outline your learning path in minutes.',
  },
  {
    title: 'Run focused sessions',
    desc: 'Use the timer to log deep-work blocks without the noise.',
  },
  {
    title: 'Review and improve',
    desc: 'Analytics, weekly reports and AI insights keep you on course.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'FocusNexa completely changed how I study. The weekly reports show me exactly where my time goes — my focus score is up 30%.',
    name: 'Sarah Chen',
    role: 'Computer Science student',
  },
  {
    quote:
      'The timer and goal tracking are exactly what I needed. I have finished every milestone ahead of schedule this semester.',
    name: 'Michael Rodriguez',
    role: 'Data Science student',
  },
  {
    quote:
      'Finally a study tool that feels calm instead of chaotic. The AI study plan saved me hours of planning every week.',
    name: 'Emily Watson',
    role: 'MBA candidate',
  },
];

/* Scroll-reveal: adds .is-visible to .reveal descendants once they enter view */
const useReveal = () => {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const els = Array.from(root.querySelectorAll('.reveal'));
    if (!els.length) return undefined;

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return ref;
};

/* Animated count-up for stats, triggered on scroll into view */
const CountUp = ({ to, decimals = 0, suffix = '' }) => {
  const ref = useRef(null);
  const [value, setValue] = useState(() =>
    typeof window !== 'undefined' && !('IntersectionObserver' in window) ? to : 0
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        if (prefersReducedMotion()) {
          setValue(to);
          return;
        }
        const start = performance.now();
        const duration = 1400;
        const tick = (t) => {
          const p = Math.min(1, (t - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          setValue(to * eased);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [to]);

  return (
    <span ref={ref} className="tnum">
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
};

/* Floating glass product preview — dashboard mock, timer ring, goals card, chips */
const LandingPreview = () => {
  const layerRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const tilts = layerRef.current
      ? Array.from(layerRef.current.querySelectorAll('.lp-tilt'))
      : [];
    if (!tilts.length) return undefined;
    const onMove = (e) => {
      for (const el of tilts) {
        const rect = el.getBoundingClientRect();
        const nx = Math.min(1, Math.max(-1, (e.clientX - (rect.left + rect.width / 2)) / 240));
        const ny = Math.min(1, Math.max(-1, (e.clientY - (rect.top + rect.height / 2)) / 240));
        el.style.transform = `rotateX(${(ny * 5).toFixed(2)}deg) rotateY(${(nx * 5).toFixed(2)}deg)`;
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <div className="lp-preview" ref={layerRef} aria-hidden="true">
      <div className="lp-float lp-float-1">
        <div className="lp-tilt">
          <div className="lp-card lp-dash">
            <div className="lp-dash-head">
              <span className="lp-dash-title">Weekly focus</span>
              <span className="lp-dash-value tnum">18h 40m</span>
            </div>
            <svg className="lp-area" viewBox="0 0 220 72" preserveAspectRatio="none">
              <defs>
                <linearGradient id="lpAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path className="lp-area-fill" d="M0,58 C30,50 45,30 70,36 C95,42 110,18 140,24 C170,30 185,12 220,16 L220,72 L0,72 Z" fill="url(#lpAreaFill)" />
              <path
                className="lp-area-line"
                d="M0,58 C30,50 45,30 70,36 C95,42 110,18 140,24 C170,30 185,12 220,16"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="lp-float lp-float-2">
        <div className="lp-tilt">
          <div className="lp-card lp-timer">
            <svg className="ap-ring" width="52" height="52" viewBox="0 0 56 56">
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

      <div className="lp-float lp-float-3">
        <div className="lp-tilt">
          <div className="lp-card lp-goal">
            <div className="lp-goal-head">
              <span className="lp-goal-title">Calculus Final</span>
              <span className="lp-goal-pct tnum">68%</span>
            </div>
            <div className="lp-goal-track">
              <div className="lp-goal-fill" />
            </div>
            <span className="lp-goal-sub">12h 30m of 18h logged</span>
          </div>
        </div>
      </div>

      <div className="lp-float lp-float-4">
        <div className="lp-tilt lp-chips">
          <span className="ap-chip">
            Focus Score <b className="tnum">92</b> <span className="ap-up">↑</span>
          </span>
          <span className="ap-chip">Streak <b className="tnum">14</b> days</span>
        </div>
      </div>
    </div>
  );
};

/* Glass demo modal */
const DemoModal = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="lp-modal-backdrop" onClick={onClose}>
      <div
        className="lp-modal glass-strong"
        role="dialog"
        aria-modal="true"
        aria-label="FocusNexa product demo"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="lp-modal-head">
          <div>
            <h3 className="lp-modal-title">FocusNexa in 30 seconds</h3>
            <p className="lp-modal-sub">A quick walkthrough of a deep-work session</p>
          </div>
          <button type="button" className="lp-modal-close" onClick={onClose} aria-label="Close demo">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div className="lp-modal-demo" aria-hidden="true">
          <div className="lp-demo-ring">
            <svg width="120" height="120" viewBox="0 0 56 56">
              <circle cx="28" cy="28" r="24" fill="none" stroke="rgba(148, 163, 184, 0.28)" strokeWidth="5" />
              <circle
                className="lp-demo-ring-fg"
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
            <span className="lp-demo-time tnum">24:36</span>
          </div>
          <div className="lp-demo-steps">
            <div className="lp-demo-step done"><CheckCircleIcon size={15} /> Topic selected</div>
            <div className="lp-demo-step done"><CheckCircleIcon size={15} /> Timer running</div>
            <div className="lp-demo-step active">Session logged to analytics</div>
          </div>
          <div className="lp-demo-bars">
            {[40, 65, 50, 80, 60, 90, 72].map((h, i) => (
              <i key={i} className="ap-bar" style={{ height: `${h}%`, animationDelay: `${-i * 0.4}s` }} />
            ))}
          </div>
        </div>
        <div className="lp-modal-foot">
          <Link to="/register" className="btn btn-primary-modern" onClick={onClose}>
            Try it free
          </Link>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

const Landing = () => {
  const [scrolled, setScrolled] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const revealRef = useReveal();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="landing" ref={revealRef}>
      {/* ===== Nav ===== */}
      <header className={`lp-nav${scrolled ? ' scrolled' : ''}`}>
        <nav className="lp-nav-pill" aria-label="Main navigation">
          <Link to="/" className="lp-brand">
            <span className="lp-logo-mark">
              <LogoIcon size={20} />
            </span>
            <span className="lp-brand-text">FocusNexa</span>
          </Link>
          <div className="lp-nav-links">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <a href="#faq">FAQ</a>
          </div>
          <div className="lp-nav-actions">
            <ThemeToggle />
            <Link to="/login" className="btn btn-ghost lp-nav-login">Login</Link>
            <Link to="/register" className="btn btn-primary-modern lp-nav-cta">Get Started</Link>
          </div>
        </nav>
      </header>

      {/* ===== Hero ===== */}
      <section className="lp-hero">
        <div className="lp-hero-bg" aria-hidden="true">
          <NetworkBackground />
        </div>
        <div className="container lp-hero-inner">
          <div className="lp-hero-copy">
            <div className="lp-badge reveal">
              <SparklesIcon size={14} />
              <span>New — AI-powered study plans</span>
            </div>
            <h1 className="lp-hero-title reveal">
              Focus Better. <span className="gradient-text">Learn Smarter.</span> Grow Faster.
            </h1>
            <p className="lp-hero-sub reveal">
              The calm, AI-powered study platform for students. Plan your learning,
              track your progress, and turn daily effort into measurable results.
            </p>
            <div className="lp-hero-cta reveal">
              <Link to="/register" className="btn btn-primary-modern btn-lg lp-btn-primary">
                Start Learning Free
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
              <button type="button" className="btn lp-btn-glass btn-lg" onClick={() => setDemoOpen(true)}>
                Watch Demo
              </button>
            </div>
          </div>

          {/* Floating product preview */}
          <div className="lp-hero-visual">
            <LandingPreview />
          </div>
        </div>

        {/* Stats */}
        <div className="container lp-stats reveal">
          <div className="lp-stat-card">
            <span className="lp-stat-num"><CountUp to={10} suffix="K+" /></span>
            <span className="lp-stat-label">Active students</span>
          </div>
          <div className="lp-stat-card">
            <span className="lp-stat-num"><CountUp to={500} suffix="K+" /></span>
            <span className="lp-stat-label">Study hours logged</span>
          </div>
          <div className="lp-stat-card">
            <span className="lp-stat-num"><CountUp to={4.9} decimals={1} /></span>
            <span className="lp-stat-label">Average rating</span>
          </div>
        </div>
      </section>

      {/* ===== Features ===== */}
      <section className="lp-section" id="features">
        <div className="container">
          <div className="lp-section-head reveal">
            <span className="lp-eyebrow">Features</span>
            <h2 className="lp-section-title">Everything you need to study better</h2>
            <p className="lp-section-sub">
              Calm, focused tools that turn daily effort into measurable progress.
            </p>
          </div>
          <div className="lp-features-grid">
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className="lp-feature glass reveal"
                style={{ transitionDelay: `${i * 70}ms` }}
                onPointerMove={authCardSpotlight}
              >
                <span className="lp-feature-icon">{f.icon}</span>
                <h3 className="lp-feature-title">{f.title}</h3>
                <p className="lp-feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== How it works ===== */}
      <section className="lp-section" id="how-it-works">
        <div className="container">
          <div className="lp-section-head reveal">
            <span className="lp-eyebrow">How it works</span>
            <h2 className="lp-section-title">Up and running in three steps</h2>
            <p className="lp-section-sub">No setup maze — just plan, focus, review.</p>
          </div>
          <div className="lp-steps">
            {STEPS.map((s, i) => (
              <div key={s.title} className="lp-step reveal" style={{ transitionDelay: `${i * 90}ms` }}>
                <span className="lp-step-num tnum">{i + 1}</span>
                <h3 className="lp-step-title">{s.title}</h3>
                <p className="lp-step-desc">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== AI showcase ===== */}
      <section className="lp-section">
        <div className="container">
          <div className="lp-ai glass-gradient-border reveal">
            <div className="lp-ai-copy">
              <span className="lp-eyebrow">AI insights</span>
              <h2 className="lp-ai-title">A study plan that adapts to you</h2>
              <p className="lp-ai-desc">
                FocusNexa analyzes your sessions, topics and goals to suggest what to
                study next — and when you're drifting, it nudges you back on track.
              </p>
              <ul className="lp-ai-list">
                <li><CheckCircleIcon size={15} /> Personalized daily plans</li>
                <li><CheckCircleIcon size={15} /> Weak-area detection</li>
                <li><CheckCircleIcon size={15} /> Smart session recommendations</li>
              </ul>
              <Link to="/register" className="btn btn-primary-modern">
                Get your plan
              </Link>
            </div>
            <div className="lp-ai-card" aria-hidden="true">
              <div className="lp-ai-card-head">
                <SparklesIcon size={15} />
                <span>Today's plan</span>
              </div>
              <div className="lp-ai-item"><span className="lp-ai-dot" /> Organic Chemistry — 50 min</div>
              <div className="lp-ai-item"><span className="lp-ai-dot" /> Linear Algebra problem set — 40 min</div>
              <div className="lp-ai-item dim"><span className="lp-ai-dot" /> Break — 10 min</div>
              <div className="lp-ai-note">Based on 3 weak sessions this week</div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Testimonials ===== */}
      <section className="lp-section" id="faq">
        <div className="container">
          <div className="lp-section-head reveal">
            <span className="lp-eyebrow">Loved by students</span>
            <h2 className="lp-section-title">Quiet tools, loud results</h2>
          </div>
          <div className="lp-quotes-grid">
            {TESTIMONIALS.map((t, i) => (
              <figure key={t.name} className="lp-quote glass reveal" style={{ transitionDelay: `${i * 90}ms` }}>
                <blockquote className="lp-quote-text">“{t.quote}”</blockquote>
                <figcaption className="lp-quote-author">
                  <span className="lp-avatar">{t.name.charAt(0)}</span>
                  <span>
                    <strong>{t.name}</strong>
                    <em>{t.role}</em>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Final CTA ===== */}
      <section className="lp-cta-band">
        <div className="container">
          <div className="lp-cta glass reveal">
            <h2 className="lp-cta-title">Ready to study with intent?</h2>
            <p className="lp-cta-sub">Free forever plan. No credit card required.</p>
            <div className="lp-cta-actions">
              <Link to="/register" className="btn btn-primary-modern btn-lg">Get Started Free</Link>
              <Link to="/login" className="btn lp-btn-glass btn-lg">Sign in</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Footer ===== */}
      <footer className="lp-footer">
        <div className="container lp-footer-inner">
          <div className="lp-footer-brand">
            <span className="lp-logo-mark"><LogoIcon size={18} /></span>
            <span className="lp-brand-text">FocusNexa</span>
            <p>Focus Better. Learn Smarter. Grow Faster.</p>
          </div>
          <div className="lp-footer-links">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <Link to="/login">Login</Link>
            <Link to="/register">Get Started</Link>
          </div>
          <p className="lp-footer-copy">© 2026 FocusNexa. All rights reserved.</p>
        </div>
      </footer>

      <DemoModal open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
};

export default Landing;
