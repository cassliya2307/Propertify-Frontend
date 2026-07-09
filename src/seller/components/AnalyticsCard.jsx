import styles from './AnalyticsCard.module.css';

export default function AnalyticsCard({ title, value, percentage = 75, progressLabel, color = '#2563eb' }) {
  const size = 64;
  const radius = size * 0.4;
  const strokeWidth = 5;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className={styles.card}>
      <div className={styles.meta}>
        <span className={styles.label}>{title}</span>
        <strong className={styles.val}>{value}</strong>
        {progressLabel && <span className={styles.sub}>{progressLabel}</span>}
      </div>

      <div className={styles.circleWrapper} style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#f1f5f9"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
          />
        </svg>
        <div className={styles.percentText} style={{ color: color }}>
          {percentage}%
        </div>
      </div>
    </div>
  );
}
