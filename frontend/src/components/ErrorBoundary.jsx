import { Component } from 'react';
import { LogoIcon } from './Icons';

/* Top-level safety net — a render crash shows a friendly glass card
   instead of a blank page */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('[FocusNexa] Uncaught render error:', error, info?.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="error-boundary">
        <div className="error-boundary-card glass-strong">
          <span className="error-boundary-brand">
            <LogoIcon size={22} />
            FocusNexa
          </span>
          <h1 className="error-boundary-title">Something went wrong</h1>
          <p className="error-boundary-desc">
            An unexpected error occurred. Reloading usually fixes it — your data is safe.
          </p>
          <button type="button" className="btn btn-primary-modern" onClick={this.handleReload}>
            Reload page
          </button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
