import styles from './TrustScoreCard.module.css';

export default function TrustScoreCard({ score = 85, factors = {} }) {
  const defaultFactors = {
    ownership: factors.ownership || 90,
    document: factors.document || 85,
    inspection: factors.inspection || 80,
    legal: factors.legal || 95,
    history: factors.history || 75
  };

  const riskLevel = score >= 80 ? 'Low Risk' : score >= 50 ? 'Medium Risk' : 'High Risk';
  const riskClass = score >= 80 ? styles.riskLow : score >= 50 ? styles.riskMed : styles.riskHigh;

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div>
          <h3 className={styles.title}>Asset Trust Score</h3>
          <p className={styles.sub}>Platform credibility audit results</p>
        </div>
        <div className={`${styles.riskBadge} ${riskClass}`}>
          {riskLevel}
        </div>
      </div>

      <div className={styles.scoreRow}>
        <div className={styles.scoreCircle}>
          <span className={styles.scoreVal}>{score}</span>
          <span className={styles.scoreMax}>/100</span>
        </div>
        <p className={styles.scoreMessage}>
          This score reflects the current aggregate validations completed by officers, surveyors, and legal counsels.
        </p>
      </div>

      <div className={styles.factors}>
        <div className={styles.factor}>
          <div className={styles.factorLabel}>
            <span>Ownership Verification</span>
            <strong>{defaultFactors.ownership}%</strong>
          </div>
          <div className={styles.bar}><div className={styles.fill} style={{ width: `${defaultFactors.ownership}%` }} /></div>
        </div>
        <div className={styles.factor}>
          <div className={styles.factorLabel}>
            <span>Document Validity Search</span>
            <strong>{defaultFactors.document}%</strong>
          </div>
          <div className={styles.bar}><div className={styles.fill} style={{ width: `${defaultFactors.document}%` }} /></div>
        </div>
        <div className={styles.factor}>
          <div className={styles.factorLabel}>
            <span>Survey & Coordinate Inspection</span>
            <strong>{defaultFactors.inspection}%</strong>
          </div>
          <div className={styles.bar}><div className={styles.fill} style={{ width: `${defaultFactors.inspection}%` }} /></div>
        </div>
        <div className={styles.factor}>
          <div className={styles.factorLabel}>
            <span>Legal Counsel Clearances</span>
            <strong>{defaultFactors.legal}%</strong>
          </div>
          <div className={styles.bar}><div className={styles.fill} style={{ width: `${defaultFactors.legal}%` }} /></div>
        </div>
        <div className={styles.factor}>
          <div className={styles.factorLabel}>
            <span>Historical Deed Ownership</span>
            <strong>{defaultFactors.history}%</strong>
          </div>
          <div className={styles.bar}><div className={styles.fill} style={{ width: `${defaultFactors.history}%` }} /></div>
        </div>
      </div>
    </div>
  );
}
