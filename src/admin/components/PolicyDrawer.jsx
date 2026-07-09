import { useState, useEffect, useCallback, useMemo } from 'react';
import { propertiesService, usersService } from '../../services/index.js';
import StatusBadge from './StatusBadge.jsx';
import styles from './PolicyDrawer.module.css';

function PolicyDrawer({
  policy,
  onClose,
  onRenew,
  onCancel
}) {
  const [property, setProperty] = useState(null);
  const [owner, setOwner] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const loadDetails = useCallback(async () => {
    setIsLoading(true);
    try {
      const propRes = await propertiesService.getById(policy.propertyId);
      if (propRes.success) setProperty(propRes.data);

      const userRes = await usersService.getUsers({ search: policy.ownerName });
      if (userRes.success && userRes.data?.length > 0) {
        setOwner(userRes.data[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [policy]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  // Premium Billing History Mock
  const premiumHistory = useMemo(() => {
    return [
      { id: `TXN-PRM-${policy.id}-01`, date: policy.startDate, amount: policy.premiumAmount, status: 'paid', description: 'Annual policy premium invoice.' }
    ];
  }, [policy]);

  // Risk Indicators Mock based on Property Score
  const riskIndicators = useMemo(() => {
    const scoreVal = property ? (property.trustScore || 85) : 85;
    return [
      { name: 'Registry Conformity Rate', score: scoreVal, level: scoreVal >= 80 ? 'Optimal' : 'Low' },
      { name: 'Valuation Price Index Deviation', score: Math.round(92 + Math.random() * 5), level: 'Optimal' },
      { name: 'Claims Loss Probability Rate', score: scoreVal >= 80 ? 8 : (scoreVal >= 50 ? 25 : 60), level: scoreVal >= 80 ? 'Optimal' : 'Elevated' }
    ];
  }, [property]);

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.drawer}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <button className={styles.closeBtn} onClick={onClose} aria-label="Close policy drawer">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
            <div>
              <div className={styles.headerBadgeRow}>
                <span className={styles.polId}>{policy.id}</span>
                <StatusBadge status={policy.status} />
              </div>
              <h2 className={styles.title}>{policy.provider || 'Leadway Assurance PLC'}</h2>
            </div>
          </div>
          <button className={styles.closePanelBtn} onClick={onClose}>Close panel</button>
        </div>

        {/* Tab Headers */}
        <div className={styles.tabs}>
          <button className={activeTab === 'overview' ? styles.tabActive : ''} onClick={() => setActiveTab('overview')}>Overview</button>
          <button className={activeTab === 'premium' ? styles.tabActive : ''} onClick={() => setActiveTab('premium')}>Premium History</button>
          <button className={activeTab === 'risk' ? styles.tabActive : ''} onClick={() => setActiveTab('risk')}>Risk Indicators</button>
        </div>

        {/* Content */}
        <div className={styles.content}>
          {isLoading ? (
            <div className={styles.loaderContainer}>
              <div className={styles.spinner} />
              <p>Loading coverage details...</p>
            </div>
          ) : (
            <div className={styles.panelContent}>
              
              {/* Coverage Limits Card */}
              {activeTab === 'overview' && (
                <>
                  <div className={styles.coverageCard}>
                    <span className={styles.covLabel}>Coverage Limit</span>
                    <span className={styles.covValue}>₦{Number(policy.coverageAmount || 0).toLocaleString()}</span>
                    <div className={styles.divider} />
                    <div className={styles.covPremiumRow}>
                      <div>
                        <label>Annual Premium</label>
                        <strong>₦{Number(policy.premiumAmount || 0).toLocaleString()}</strong>
                      </div>
                      <div>
                        <label>Deductible Margin</label>
                        <strong>₦0 (Nil)</strong>
                      </div>
                    </div>
                  </div>

                  {policy.status === 'active' && (
                    <div className={styles.actionBtnRow}>
                      <button className={styles.renewBtn} onClick={() => onRenew(policy)}>
                        Renew Policy
                      </button>
                      <button className={styles.cancelBtn} onClick={() => onCancel(policy)}>
                        Cancel Policy
                      </button>
                    </div>
                  )}

                  {/* Connected Property details */}
                  {property && (
                    <div className={styles.section}>
                      <h3 className={styles.sectionTitle}>Linked Property Asset</h3>
                      <div className={styles.entityCard}>
                        <div className={styles.avatar}>P</div>
                        <div>
                          <span className={styles.entityName}>{property.title}</span>
                          <span className={styles.entitySub}>{property.state}, {property.city} • Trust Score: {property.trustScore || 'N/A'}/100</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Connected Owner details */}
                  {owner && (
                    <div className={styles.section}>
                      <h3 className={styles.sectionTitle}>Linked Insured Owner</h3>
                      <div className={styles.entityCard}>
                        <div className={styles.avatar} style={{ borderRadius: '50%', backgroundColor: '#EFF6FF', color: '#1D4ED8' }}>
                          {owner.name[0]}
                        </div>
                        <div>
                          <span className={styles.entityName}>{owner.name}</span>
                          <span className={styles.entitySub}>ID: {owner.id} • {owner.email}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Claims Info Summary */}
                  <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>Linked Claims Summary</h3>
                    <p className={styles.sectionDesc}>No open indemnity claims reported under this policy cover.</p>
                  </div>
                </>
              )}

              {/* Premium History */}
              {activeTab === 'premium' && (
                <div className={styles.section}>
                  <h3 className={styles.sectionTitle}>Premium Payment History</h3>
                  <div className={styles.historyList}>
                    {premiumHistory.map((h, hi) => (
                      <div key={hi} className={styles.historyItem}>
                        <div className={styles.historyHeader}>
                          <strong>{h.description}</strong>
                          <span className={styles.historyStatus}>{h.status}</span>
                        </div>
                        <div className={styles.historyBody}>
                          <span>Ref: {h.id} • Date: {new Date(h.date).toLocaleDateString()}</span>
                          <strong>₦{Number(h.amount).toLocaleString()}</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Risk Indicators */}
              {activeTab === 'risk' && (
                <div className={styles.section}>
                  <h3 className={styles.sectionTitle}>Insurance Underwriting Risk Analysis</h3>
                  <div className={styles.riskList}>
                    {riskIndicators.map((ri, idx) => (
                      <div key={idx} className={styles.riskItem}>
                        <div className={styles.riskHeader}>
                          <span>{ri.name}</span>
                          <span className={`${styles.riskLevelTag} ${ri.level === 'Optimal' ? styles.riskOptimal : styles.riskWarning}`}>
                            {ri.level}
                          </span>
                        </div>
                        <div className={styles.progBar}>
                          <div className={styles.progFill} style={{ width: `${ri.score}%`, backgroundColor: ri.level === 'Optimal' ? '#10B981' : '#F59E0B' }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PolicyDrawer;
