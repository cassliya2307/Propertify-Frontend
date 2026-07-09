import styles from './ListingPerformanceChart.module.css';

export default function ListingPerformanceChart({ title, data = [] }) {
  const chartHeight = 180;
  const barWidth = 24;
  const barGap = 32;

  // Render dummy metrics if no chart data passes
  const chartPoints = data.length > 0 ? data : [
    { label: 'Jan', value: 80 },
    { label: 'Feb', value: 120 },
    { label: 'Mar', value: 170 },
    { label: 'Apr', value: 110 },
    { label: 'May', value: 230 },
    { label: 'Jun', value: 290 },
  ];

  const maxVal = Math.max(...chartPoints.map(p => p.value)) || 300;

  return (
    <div className={styles.card}>
      <h3 className={styles.title}>{title || 'Monthly Traffic Performance'}</h3>
      <p className={styles.subtitle}>Consolidated statistics across your active real estate portfolio</p>

      <div className={styles.chartWrapper}>
        <svg viewBox={`0 0 400 ${chartHeight}`} className={styles.svg}>
          {/* Y-axis lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
            const y = chartHeight - 30 - ratio * (chartHeight - 50);
            return (
              <g key={index}>
                <line x1="20" y1={y} x2="380" y2={y} stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
                <text x="5" y={y + 4} className={styles.axisText}>
                  {Math.round(ratio * maxVal)}
                </text>
              </g>
            );
          })}

          {/* Bar Chart Points */}
          {chartPoints.map((p, index) => {
            const x = 50 + index * (barWidth + barGap);
            const height = (p.value / maxVal) * (chartHeight - 50);
            const y = chartHeight - 30 - height;

            return (
              <g key={index} className={styles.barGroup}>
                {/* Tooltip text on hover */}
                <text x={x + barWidth / 2} y={y - 6} textAnchor="middle" className={styles.barTooltip}>
                  {p.value}
                </text>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={height}
                  rx="4"
                  fill="url(#blueGradient)"
                  className={styles.bar}
                />
                <text x={x + barWidth / 2} y={chartHeight - 12} textAnchor="middle" className={styles.axisText}>
                  {p.label}
                </text>
              </g>
            );
          })}

          <defs>
            <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#60a5fa" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className={styles.legend}>
        <div className={styles.legendItem}>
          <span className={styles.legendIndicator} style={{ backgroundColor: '#2563eb' }} />
          <span>Views Count</span>
        </div>
      </div>
    </div>
  );
}
