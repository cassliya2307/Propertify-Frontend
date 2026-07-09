import { useState, useEffect, useCallback, useMemo } from 'react';
import { trustScoreService } from '../../services/index.js';
import styles from './ScoreDetailsDrawer.module.css';

function getRiskColor(score) {
  if (score >= 90) return '#10B981'; // bright green
  if (score >= 80) return '#22C55E'; // green
  if (score >= 50) return '#F59E0B'; // amber/yellow
  if (score >= 30) return '#EA580C'; // orange
  return '#EF4444'; // red
}

function getRiskLabel(score) {
  if (score >= 90) return 'Excellent';
  if (score >= 80) return 'Low Risk';
  if (score >= 50) return 'Medium Risk';
  if (score >= 30) return 'High Risk';
  return 'Critical';
}

function ScoreDetailsDrawer({
  scoreItem,
  onClose,
  onRecalculate
}) {
  const [detail, setDetail] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRecalculating, setIsRecalculating] = useState(false);

  const fetchScoreDetail = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await trustScoreService.getById(scoreItem.propertyId);
      if (res.success) {
        setDetail(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [scoreItem.propertyId]);

  useEffect(() => {
    fetchScoreDetail();
  }, [fetchScoreDetail]);

  const handleRecalculate = async () => {
    setIsRecalculating(true);
    try {
      const res = await trustScoreService.recalculate(scoreItem.propertyId);
      if (res.success) {
        onRecalculate(scoreItem.propertyId, res.data.score);
        await fetchScoreDetail();
      }
    } catch (err) {
      alert('Failed to recalculate score.');
    } finally {
      setIsRecalculating(false);
    }
  };

  const currentScore = detail ? detail.score : scoreItem.score;

  // Visual Circular Gauge dimensions
  const radius = 50;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (currentScore / 100) * circumference;

  // Mock score categories breakdowns
  const breakdown = useMemo(() => {
    return [
      { name: 'Document Score', score: Math.min(100, currentScore + 4), color: '#3B82F6', desc: 'Registry titles, survey maps, approvals completeness.' },
      { name: 'Legal Score', score: Math.min(100, currentScore - 2), color: '#8B5CF6', desc: 'Chain of ownership reviews, litigation liability index.' },
      { name: 'Verification Score', score: Math.min(100, currentScore + 1), color: '#EC4899', desc: 'Site pegs survey match accuracy ratings.' },
      { name: 'Ownership Score', score: Math.min(100, currentScore + 5), color: '#10B981', desc: 'Deed registration logs confidence margin.' },
    ];
  }, [currentScore]);

  // Mock historical trend
  const trendHistory = useMemo(() => {
    return [
      { date: 'Current Audit', score: currentScore, level: getRiskLabel(currentScore) },
      { date: '3 Months Ago', score: Math.max(0, currentScore - 5), level: getRiskLabel(Math.max(0, currentScore - 5)) },
      { date: '6 Months Ago', score: Math.max(0, currentScore - 9), level: getRiskLabel(Math.max(0, currentScore - 9)) },
    ];
  }, [currentScore]);

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.drawer}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <button className={styles.closeBtn} onClick={onClose} aria-label="Close analytics drawer">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
            <div>
              <span className={styles.caseId}>{scoreItem.propertyId}</span>
              <h2 className={styles.title}>{scoreItem.propertyName}</h2>
            </div>
          </div>
          <button className={styles.recalcBtn} onClick={handleRecalculate} disabled={isRecalculating}>
            {isRecalculating ? 'Recalculating...' : 'Recalculate'}
          </button>
        </div>

        {/* Content */}
        <div className={styles.content}>
          {isLoading ? (
            <div className={styles.loaderContainer}>
              <div className={styles.spinner} />
              <p>Loading score breakdown details...</p>
            </div>
          ) : (
            <div className={styles.panelContent}>
              
              {/* Radial Gauge Card */}
              <div className={styles.gaugeCard}>
                <div className={styles.gaugeWrapper}>
                  <svg width="120" height="120" className={styles.svgCircle}>
                    <circle
                      cx="60"
                      cy="60"
                      r={radius}
                      fill="transparent"
                      stroke="#E5E7E6"
                      strokeWidth={strokeWidth}
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r={radius}
                      fill="transparent"
                      stroke={getRiskColor(currentScore)}
                      strokeWidth={strokeWidth}
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      transform="rotate(-90 60 60)"
                    />
                  </svg>
                  <div className={styles.gaugeText}>
                    <span className={styles.gaugeValue}>{currentScore}</span>
                    <span className={styles.gaugeLabel}>Audit</span>
                  </div>
                </div>
                <div className={styles.gaugeMeta}>
                  <span className={styles.riskLabel} style={{ color: getRiskColor(currentScore) }}>
                    {getRiskLabel(currentScore)} Risk Profile
                  </span>
                  <p className={styles.gaugeDesc}>
                    This property has a trust score of <strong>{currentScore}/100</strong>. It indicates a <strong>{getRiskLabel(currentScore).toLowerCase()}</strong> risk index for ownership registry validity.
                  </p>
                </div>
              </div>

              {/* Score Breakdown Tab Progress Bars */}
              <div className={styles.section}>
                <h3 className={styles.sectionTitle}>Calculated Vector Indexes</h3>
                <div className={styles.breakdownGrid}>
                  {breakdown.map((item, idx) => (
                    <div key={idx} className={styles.breakdownRow}>
                      <div className={styles.breakdownMeta}>
                        <div className={styles.breakdownHeader}>
                          <span className={styles.breakdownName}>{item.name}</span>
                          <span className={styles.breakdownVal}>{item.score}%</span>
                        </div>
                        <span className={styles.breakdownDesc}>{item.desc}</span>
                      </div>
                      <div className={styles.barContainer}>
                        <div className={styles.barFill} style={{ width: `${item.score}%`, backgroundColor: item.color }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Factors list */}
              {detail && detail.factors && (
                <div className={styles.section}>
                  <h3 className={styles.sectionTitle}>Weighted Contributions Audit</h3>
                  <div className={styles.factorsList}>
                    {detail.factors.map((fact, fi) => (
                      <div key={fi} className={styles.factorItem}>
                        <div className={styles.factorHeader}>
                          <span className={styles.factorStatusIcon} style={{ color: fact.status === 'success' ? '#10B981' : '#F59E0B' }}>
                            {fact.status === 'success' ? '✓' : '⚠'}
                          </span>
                          <span className={styles.factorName}>{fact.name}</span>
                          <span className={styles.factorWeight}>{fact.score}% Match</span>
                        </div>
                        <p className={styles.factorDesc}>{fact.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* History trend */}
              <div className={styles.section}>
                <h3 className={styles.sectionTitle}>Historical Trend</h3>
                <div className={styles.trendList}>
                  {trendHistory.map((tr, ti) => (
                    <div key={ti} className={styles.trendRow}>
                      <span className={styles.trendDate}>{tr.date}</span>
                      <div className={styles.trendRight}>
                        <span className={styles.trendScoreBadge} style={{ backgroundColor: getRiskColor(tr.score) }}>
                          {tr.score}
                        </span>
                        <span className={styles.trendLevel}>{tr.level}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ScoreDetailsDrawer;
