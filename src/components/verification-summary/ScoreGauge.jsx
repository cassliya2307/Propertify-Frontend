import styles from './ScoreGauge.module.css';

function ScoreGauge({ score, size = 140, label = 'Trust Score', riskLabel }) {
  const strokeWidth = size * 0.08;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  const dashOffset = circumference - progress;

  const valueFontSize = size * 0.22;
  const maxFontSize = size * 0.08;

  return (
    <div className={styles.scoreGauge} style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5e5e5"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#2d6a4f"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          className={styles.progressRing}
          style={{ '--dashoffset': dashOffset, '--circumference': circumference }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>

      <div className={styles.scoreGaugeCenter}>
        <span
          className={styles.scoreGaugeValue}
          style={{ fontSize: `${valueFontSize}px` }}
        >
          {score}
        </span>
        <span
          className={styles.scoreGaugeMax}
          style={{ fontSize: `${maxFontSize}px` }}
        >
          /100
        </span>
      </div>

      {(label || riskLabel) && (
        <div className={styles.scoreGaugeFooter}>
          {label && <span className={styles.scoreGaugeLabel}>{label}</span>}
          {riskLabel && <span className={styles.scoreGaugeRiskPill}>{riskLabel}</span>}
        </div>
      )}
    </div>
  );
}

export default ScoreGauge;