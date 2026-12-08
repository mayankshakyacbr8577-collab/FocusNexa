const Sparkline = ({ data }) => {
  if (!Array.isArray(data) || data.length < 2) return null;

  const width = 120;
  const height = 28;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const step = width / (data.length - 1);

  const points = data
    .map((v, i) => `${(i * step).toFixed(1)},${(height - ((v - min) / range) * (height - 4) - 2).toFixed(1)}`)
    .join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
      <polyline
        points={points}
        fill="none"
        style={{ stroke: 'var(--accent)' }}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
};

const StatCard = ({ title, value, subtitle, icon, trend, color = 'primary', spark }) => {
  const colorClasses = {
    primary: 'stat-primary',
    success: 'stat-success',
    warning: 'stat-warning',
    error: 'stat-error',
  };

  return (
    <div className={`stat-card ${colorClasses[color] || colorClasses.primary}`}>
      <div className="stat-header">
        <span className="stat-icon">{icon}</span>
        {trend !== undefined && trend !== null && (
          <span className={`stat-trend ${trend > 0 ? 'positive' : trend < 0 ? 'negative' : ''}`}>
            {trend > 0 ? '↑' : trend < 0 ? '↓' : '→'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="stat-body">
        <h3 className="stat-value">{value}</h3>
        <p className="stat-title">{title}</p>
        {subtitle && <p className="stat-subtitle">{subtitle}</p>}
      </div>
      {spark && (
        <div className="stat-sparkline">
          <Sparkline data={spark} />
        </div>
      )}
    </div>
  );
};

export default StatCard;
