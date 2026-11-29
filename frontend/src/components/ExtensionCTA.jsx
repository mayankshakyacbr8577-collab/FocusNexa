import { useState } from 'react';

const ExtensionCTA = ({ variant = 'card' }) => {
  const [showModal, setShowModal] = useState(false);

  const openDownloadModal = () => setShowModal(true);
  const closeDownloadModal = () => setShowModal(false);

  const renderModal = () => {
    if (!showModal) return null;

    return (
      <div className="extension-modal-backdrop" onClick={closeDownloadModal}>
        <div className="extension-modal" onClick={(e) => e.stopPropagation()}>
          <div className="extension-modal-header">
            <div className="extension-modal-title-wrap">
              <span className="extension-cta-icon">🧩</span>
              <div>
                <h3>FocusNexa Chrome Extension</h3>
                <span className="extension-cta-badge extension-badge-ready">Chrome Web Extension</span>
              </div>
            </div>
            <button
              type="button"
              className="extension-modal-close"
              onClick={closeDownloadModal}
              aria-label="Close"
            >
              ✕
            </button>
          </div>

          <p className="extension-cta-description">
            Connect your browser directly with FocusNexa. Block distracting websites during study sessions, sync your timer automatically, and track productivity in real time.
          </p>

          <div className="extension-modal-steps">
            <h4>What's included:</h4>
            <ul>
              <li>🚫 Automatic distraction blocker during active study mode</li>
              <li>⏱️ One-click Study Timer synced with your FocusNexa account</li>
              <li>📊 Real-time focus & browser activity tracking</li>
            </ul>
          </div>

          <div className="extension-modal-notice">
            The Chrome Extension package is currently being prepared for release. Once built, you can download and load it directly in <strong>chrome://extensions</strong>.
          </div>

          <div className="extension-modal-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={closeDownloadModal}>
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (variant === 'banner') {
    return (
      <>
        <div className="extension-cta-banner">
          <div className="extension-cta-banner-left">
            <div className="extension-cta-banner-icon">🧩</div>
            <div>
              <div className="extension-cta-banner-title">
                FocusNexa Chrome Extension
                <span className="extension-cta-badge extension-badge-ready">Extension</span>
              </div>
              <p className="extension-cta-banner-text">
                Block distractions while studying and sync your browser sessions directly with your dashboard.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary extension-download-btn"
            onClick={openDownloadModal}
          >
            <span>Download Chrome Extension</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
            </svg>
          </button>
        </div>
        {renderModal()}
      </>
    );
  }

  if (variant === 'sidebar') {
    return (
      <>
        <button type="button" className="extension-cta-sidebar" onClick={openDownloadModal}>
          <div className="extension-cta-icon">🧩</div>
          <div className="extension-cta-content">
            <div className="extension-cta-title">Chrome Extension</div>
            <div className="extension-cta-badge extension-badge-ready">Download</div>
          </div>
        </button>
        {renderModal()}
      </>
    );
  }

  if (variant === 'inline') {
    return (
      <>
        <div className="extension-cta-inline">
          <div className="extension-cta-inline-icon">🧩</div>
          <div className="extension-cta-inline-content">
            <h4 className="extension-cta-inline-title">FocusNexa Chrome Extension</h4>
            <p className="extension-cta-inline-text">
              Block distractions and stay focused while browsing
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={openDownloadModal}
          >
            Download Extension
          </button>
        </div>
        {renderModal()}
      </>
    );
  }

  // Default card variant
  return (
    <>
      <div className="extension-cta-card">
        <div className="extension-cta-header">
          <div className="extension-cta-icon">🧩</div>
          <div className="extension-cta-badge extension-badge-ready">Chrome Extension</div>
        </div>
        <h3 className="extension-cta-title">FocusNexa Chrome Extension</h3>
        <p className="extension-cta-description">
          Block distracting websites and stay focused while browsing. Track your browser activity and get productivity insights.
        </p>
        <div className="extension-cta-features">
          <div className="extension-cta-feature">
            <span className="extension-cta-feature-icon">🚫</span>
            <span>Block distractions</span>
          </div>
          <div className="extension-cta-feature">
            <span className="extension-cta-feature-icon">📊</span>
            <span>Track activity</span>
          </div>
          <div className="extension-cta-feature">
            <span className="extension-cta-feature-icon">🎯</span>
            <span>Boost focus</span>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={openDownloadModal}
        >
          <span>Download Chrome Extension</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
          </svg>
        </button>
      </div>
      {renderModal()}
    </>
  );
};

export default ExtensionCTA;
