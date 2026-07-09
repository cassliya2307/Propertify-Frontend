import styles from './RiskBadge.module.css';

export default function RiskBadge({ riskLevel = 'Low' }) {
  const cleanRisk = riskLevel?.toLowerCase() || 'low';
  const riskClass = styles[`risk_${cleanRisk.replace(' ', '_')}`] || styles.risk_low;

  return (
    <span className={`${styles.badge} ${riskClass}`}>
      {riskLevel}
    </span>
  );
}
