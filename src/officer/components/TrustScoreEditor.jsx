import { useState, useMemo } from 'react';
import styles from './TrustScoreEditor.module.css';

const INITIAL_FACTORS = [
  { id: 'ownership', label: 'Ownership Integrity', score: 80, weight: 20, notes: 'Valid title certificate matching land registers.' },
  { id: 'inspection', label: 'Field Coordinates Peg', score: 85, weight: 20, notes: 'Coordinates peg boundaries verified by surveyor.' },
  { id: 'documents', label: 'Documents Validity', score: 75, weight: 20, notes: 'Tax clearance papers filed.' },
  { id: 'legal', label: 'Litigation Checks', score: 90, weight: 20, notes: 'No active land disputes logged.' },
  { id: 'boundary', label: 'Boundary GIS Overlay', score: 80, weight: 10, notes: 'GIS shape match matches.' },
  { id: 'history', label: 'Historical Ownership Chain', score: 85, weight: 10, notes: 'Clear deed lineage chain.' }
];

export default function TrustScoreEditor({ onApprove, onRequestReevaluation }) {
  const [factors, setFactors] = useState(INITIAL_FACTORS);

  const handleScoreChange = (id, newScore) => {
    setFactors(prev =>
      prev.map(f => (f.id === id ? { ...f, score: Number(newScore) } : f))
    );
  };

  const totals = useMemo(() => {
    const sumProducts = factors.reduce((sum, curr) => sum + curr.score * (curr.weight / 100), 0);
    const overallScore = Math.round(sumProducts);
    
    let riskLevel = 'Low Risk';
    if (overallScore < 60) riskLevel = 'High Risk';
    else if (overallScore < 80) riskLevel = 'Medium Risk';

    return {
      overallScore,
      riskLevel
    };
  }, [factors]);

  return (
    <div className={styles.container}>
      <div className={styles.calculatorHeader}>
        <div className={styles.scoreGauge}>
          <span className={styles.gaugeLabel}>Recalculated Trust Score</span>
          <strong className={styles.gaugeValue}>{totals.overallScore} / 100</strong>
        </div>
        <div className={styles.riskStatus}>
          <span className={styles.gaugeLabel}>Risk Level Verdict</span>
          <span className={`${styles.riskBadge} ${styles[totals.riskLevel.toLowerCase().replace(' ', '_')]}`}>
            {totals.riskLevel}
          </span>
        </div>
      </div>

      <div className={styles.factorsList}>
        {factors.map(f => (
          <div key={f.id} className={styles.factorCard}>
            <div className={styles.factorMeta}>
              <div className={styles.factorNameRow}>
                <strong>{f.label}</strong>
                <span className={styles.weightLabel}>Weight: {f.weight}%</span>
              </div>
              <span className={styles.factorNotes}>{f.notes}</span>
            </div>

            <div className={styles.sliderControl}>
              <span className={styles.scoreVal}>{f.score} pts</span>
              <input
                type="range"
                min="0"
                max="100"
                value={f.score}
                onChange={e => handleScoreChange(f.id, e.target.value)}
                className={styles.rangeInput}
              />
            </div>
          </div>
        ))}
      </div>

      <div className={styles.actionRow}>
        <button className={styles.reevalBtn} onClick={() => onRequestReevaluation && onRequestReevaluation(totals.overallScore)}>
          Request Re-evaluation
        </button>
        <button className={styles.approveBtn} onClick={() => onApprove && onApprove(totals.overallScore)}>
          Approve Trust Score
        </button>
      </div>
    </div>
  );
}
