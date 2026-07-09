import { useState } from 'react';
import StatusBadge from './StatusBadge.jsx';
import styles from './EscrowDrawer.module.css';

function EscrowDrawer({
  escrow,
  onClose,
  onRelease,
  onDispute
}) {
  const [activeTab, setActiveTab] = useState('overview');

  const conditionsList = escrow.conditions ? escrow.conditions.split(', ') : [];

  const handleAction = (callback) => {
    callback(escrow);
  };

  const isHeld = escrow.status === 'held';

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.drawer}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <button className={styles.closeBtn} onClick={onClose} aria-label="Close escrow drawer">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
            <div>
              <div className={styles.headerBadgeRow}>
                <span className={styles.escId}>{escrow.id}</span>
                <StatusBadge status={escrow.status} />
              </div>
              <h2 className={styles.title}>{escrow.propertyName}</h2>
            </div>
          </div>
          <button className={styles.closePanelBtn} onClick={onClose}>Close panel</button>
        </div>

        {/* Tabs */}
        <div className={styles.tabs}>
          <button className={activeTab === 'overview' ? styles.tabActive : ''} onClick={() => setActiveTab('overview')}>Overview</button>
          <button className={activeTab === 'conditions' ? styles.tabActive : ''} onClick={() => setActiveTab('conditions')}>Release Conditions ({conditionsList.length})</button>
        </div>

        {/* Content */}
        <div className={styles.content}>
          <div className={styles.panelContent}>
            
            {activeTab === 'overview' && (
              <>
                <div className={styles.amountCard}>
                  <span className={styles.amountLabel}>Escrow Funds Held</span>
                  <span className={styles.amountValue}>₦{Number(escrow.amount).toLocaleString()}</span>
                  <span className={styles.amountCurrency}>Filing Account Target Date: {new Date(escrow.releaseDate).toLocaleDateString()}</span>
                </div>

                {isHeld && (
                  <div className={styles.actionSection}>
                    <button className={styles.releaseBtn} onClick={() => handleAction(onRelease)}>
                      Release Escrow Funds
                    </button>
                    <button className={styles.disputeBtn} onClick={() => handleAction(onDispute)}>
                      Flag Dispute
                    </button>
                  </div>
                )}

                <div className={styles.section}>
                  <h3 className={styles.sectionTitle}>Escrow Vault Accounts</h3>
                  <div className={styles.detailsGrid}>
                    <div>
                      <label>Buyer Account</label>
                      <span>{escrow.buyerName}</span>
                      <small>ID: {escrow.buyerId}</small>
                    </div>
                    <div>
                      <label>Seller Account</label>
                      <span>{escrow.sellerName}</span>
                      <small>ID: {escrow.sellerId}</small>
                    </div>
                    <div>
                      <label>Property Reference</label>
                      <span>{escrow.propertyName}</span>
                      <small>ID: {escrow.propertyId}</small>
                    </div>
                    <div>
                      <label>Conditions Check</label>
                      <span>{escrow.status === 'released' ? 'Met (Released)' : 'Audit Pending'}</span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'conditions' && (
              <div className={styles.section}>
                <h3 className={styles.sectionTitle}>Escrow Release Conditions</h3>
                <p className={styles.sectionDesc}>Registry conditions that must be validated before releasing held funds to the payee account.</p>
                <div className={styles.conditionsList}>
                  {conditionsList.map((cond, ci) => (
                    <div key={ci} className={styles.conditionItem}>
                      <div className={styles.checkIcon}>✓</div>
                      <div>
                        <strong>{cond}</strong>
                        <p>Registry check verified on matching property verification file.</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

export default EscrowDrawer;
