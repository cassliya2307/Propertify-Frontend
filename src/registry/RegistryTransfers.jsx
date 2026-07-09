import { useState, useEffect } from 'react';
import {
  verificationService,
  paymentsService,
} from '../services/index.js';
import TransferTimeline from './components/TransferTimeline.jsx';
import styles from './RegistryTransfers.module.css';

// ── Sample data ───────────────────────────────────────────────────────────────

const SAMPLE_TRANSFERS = [
  {
    id: 'TRF-2024-0881',
    propertyName: 'Lekki Gardens Phase 1, Plot 22',
    address: '14 Admiralty Road, Lekki Phase 1, Lagos State',
    buyer: 'Dr. Kemi Osuji-Nwosu',
    seller: 'Chief Emeka Okonkwo Jnr.',
    lawyer: 'Barr. Tunde Badmos (SAN)',
    officer: 'Obi Nzelu',
    paymentStatus: 'Paid',
    verificationStatus: 'Verified',
    status: 'Active',
    dateInitiated: '2026-07-01',
    dateExpected: '2026-07-20',
    amount: '₦85,000,000',
    steps: [
      { label: 'Application Received',    status: 'completed', date: '2026-07-01' },
      { label: 'Document Verification',   status: 'completed', date: '2026-07-03' },
      { label: 'Payment Confirmation',    status: 'completed', date: '2026-07-05' },
      { label: 'Registry Officer Review', status: 'active',    date: null },
      { label: 'Title Deed Preparation',  status: 'pending',   date: null },
      { label: 'Certificate Issuance',    status: 'pending',   date: null },
    ],
  },
  {
    id: 'TRF-2024-0882',
    propertyName: 'Victoria Island Commercial Suite B',
    address: 'Block 4, Plot 9, Adeola Odeku Street, V.I., Lagos',
    buyer: 'Apex Capital Holdings Ltd',
    seller: 'Mrs. Grace Nwosu-Okafor',
    lawyer: 'Barr. Chidi Okonkwo (SAN)',
    officer: 'A. Balogun',
    paymentStatus: 'Pending',
    verificationStatus: 'Pending',
    status: 'Pending',
    dateInitiated: '2026-07-04',
    dateExpected: '2026-07-25',
    amount: '₦240,000,000',
    steps: [
      { label: 'Application Received',    status: 'completed', date: '2026-07-04' },
      { label: 'Document Verification',   status: 'active',    date: null },
      { label: 'Payment Confirmation',    status: 'pending',   date: null },
      { label: 'Registry Officer Review', status: 'pending',   date: null },
      { label: 'Title Deed Preparation',  status: 'pending',   date: null },
      { label: 'Certificate Issuance',    status: 'pending',   date: null },
    ],
  },
  {
    id: 'TRF-2024-0880',
    propertyName: 'Abuja FCT Maitama District, Plot 44A',
    address: 'Shehu Shagari Way, Maitama, Abuja FCT',
    buyer: 'Alhaji Usman Garba',
    seller: 'Barr. Tunde Badmos (SAN)',
    lawyer: 'Barr. Maryam Suleiman',
    officer: 'Y. Danjuma',
    paymentStatus: 'Paid',
    verificationStatus: 'Verified',
    status: 'Completed',
    dateInitiated: '2026-06-20',
    dateExpected: '2026-07-10',
    amount: '₦120,000,000',
    steps: [
      { label: 'Application Received',    status: 'completed', date: '2026-06-20' },
      { label: 'Document Verification',   status: 'completed', date: '2026-06-22' },
      { label: 'Payment Confirmation',    status: 'completed', date: '2026-06-24' },
      { label: 'Registry Officer Review', status: 'completed', date: '2026-06-28' },
      { label: 'Title Deed Preparation',  status: 'completed', date: '2026-07-05' },
      { label: 'Certificate Issuance',    status: 'completed', date: '2026-07-08' },
    ],
  },
  {
    id: 'TRF-2024-0879',
    propertyName: 'Port Harcourt GRA Phase 3, Lot 12B',
    address: 'Rumuola Road, GRA Phase 3, Port Harcourt',
    buyer: 'SunRise Properties Nigeria Ltd',
    seller: 'Engr. Chioma Eze-Nwosu',
    lawyer: 'Barr. Emeka Obi (SAN)',
    officer: 'E. Bassey',
    paymentStatus: 'Overdue',
    verificationStatus: 'Failed',
    status: 'Rejected',
    dateInitiated: '2026-06-15',
    dateExpected: '2026-07-05',
    amount: '₦65,000,000',
    steps: [
      { label: 'Application Received',  status: 'completed', date: '2026-06-15' },
      { label: 'Document Verification', status: 'completed', date: '2026-06-17' },
      { label: 'Payment Confirmation',  status: 'pending',   date: null },
      { label: 'Registry Review',       status: 'pending',   date: null },
      { label: 'Title Deed Prep',       status: 'pending',   date: null },
      { label: 'Certificate Issuance',  status: 'pending',   date: null },
    ],
  },
];

const TABS = ['Active', 'Pending', 'Completed', 'Rejected'];

// ── Badge helpers ─────────────────────────────────────────────────────────────

function PaymentBadge({ status }) {
  const cls = {
    Paid:    styles.payPaid,
    Pending: styles.payPending,
    Overdue: styles.payOverdue,
  }[status] || styles.payPending;

  return <span className={`${styles.paymentBadge} ${cls}`}>💳 {status}</span>;
}

function VerifyBadge({ status }) {
  const cls = {
    Verified: styles.verifyOk,
    Pending:  styles.verifyPending,
    Failed:   styles.verifyFail,
  }[status] || styles.verifyPending;

  return <span className={`${styles.verifyBadge} ${cls}`}>🔐 {status}</span>;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function RegistryTransfers() {
  const [activeTab,    setActiveTab]    = useState('Active');
  const [allTransfers, setAllTransfers] = useState(SAMPLE_TRANSFERS);
  const [expandedId,   setExpandedId]   = useState(null);
  const [loading,      setLoading]      = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [verRes, payRes] = await Promise.allSettled([
          verificationService.list({ limit: 50 }),
          paymentsService.list({ limit: 50 }),
        ]);

        // Attempt to enrich sample with API data if available
        // In production this would map API fields to transfer shape
        if (
          verRes.status === 'fulfilled' && verRes.value?.data &&
          payRes.status === 'fulfilled' && payRes.value?.data
        ) {
          // Keep sample data unless a real transfer endpoint exists
        }
      } catch (err) {
        console.error('RegistryTransfers load error:', err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  function toggleExpand(id) {
    setExpandedId(prev => (prev === id ? null : id));
  }

  const filtered = allTransfers.filter(t => {
    if (activeTab === 'Active')    return t.status === 'Active';
    if (activeTab === 'Pending')   return t.status === 'Pending';
    if (activeTab === 'Completed') return t.status === 'Completed';
    if (activeTab === 'Rejected')  return t.status === 'Rejected';
    return true;
  });

  const counts = {
    Active:    allTransfers.filter(t => t.status === 'Active').length,
    Pending:   allTransfers.filter(t => t.status === 'Pending').length,
    Completed: allTransfers.filter(t => t.status === 'Completed').length,
    Rejected:  allTransfers.filter(t => t.status === 'Rejected').length,
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.pageTitle}>Title Transfers</h1>
          <p className={styles.pageSubtitle}>Loading transfer records…</p>
        </div>
        <div className={styles.loaderWrap}>
          <div className={styles.loader} />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>

      {/* ── Page Header ── */}
      <div className={styles.header}>
        <div className={styles.headerText}>
          <h1 className={styles.pageTitle}>Title Transfers</h1>
          <p className={styles.pageSubtitle}>
            Manage, review and process land title transfer applications — Government of Nigeria
          </p>
        </div>
        <div className={styles.statsRow}>
          <div className={styles.statChip}>
            <span className={styles.statChipNum} style={{ color: '#2563eb' }}>{counts.Active}</span>
            <span className={styles.statChipLabel}>Active</span>
          </div>
          <div className={styles.statChip}>
            <span className={styles.statChipNum} style={{ color: '#d97706' }}>{counts.Pending}</span>
            <span className={styles.statChipLabel}>Pending</span>
          </div>
          <div className={styles.statChip}>
            <span className={styles.statChipNum} style={{ color: '#16a34a' }}>{counts.Completed}</span>
            <span className={styles.statChipLabel}>Completed Today</span>
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className={styles.tabs}>
        {TABS.map(tab => (
          <button
            key={tab}
            className={`${styles.tabBtn} ${activeTab === tab ? styles.tabActive : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
            <span className={styles.tabCount}>{counts[tab]}</span>
          </button>
        ))}
      </div>

      {/* ── Transfer Cards ── */}
      {filtered.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>📁</div>
          <div className={styles.emptyTitle}>No {activeTab} Transfers</div>
          <div className={styles.emptyDesc}>There are currently no transfers in this category.</div>
        </div>
      ) : (
        <div className={styles.transfersList}>
          {filtered.map(transfer => (
            <div key={transfer.id} className={styles.transferCard}>

              {/* ── Transfer Header ── */}
              <div className={styles.transferHeader}>
                <div className={styles.headerLeft}>
                  <code className={styles.referenceNum}>{transfer.id}</code>
                  <div className={styles.propDetails}>
                    <strong className={styles.propName}>{transfer.propertyName}</strong>
                    <span className={styles.propAddress}>
                      <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="10" r="3" /><path d="M12 21.7C17.3 17 20 13 20 10a8 8 0 1 0-16 0c0 3 2.7 6.9 8 11.7z" />
                      </svg>
                      {transfer.address}
                    </span>
                  </div>
                </div>
                <div className={styles.headerMeta}>
                  <div className={styles.amountPill}>{transfer.amount}</div>
                  <div className={styles.dateInfo}>
                    <span className={styles.dateLabel}>Initiated</span>
                    <span className={styles.dateVal}>{transfer.dateInitiated}</span>
                  </div>
                </div>
              </div>

              {/* ── Parties Grid ── */}
              <div className={styles.partiesGrid}>
                <div className={styles.partyCol}>
                  <span className={styles.partiesLabel}>
                    <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                    </svg>
                    Buyer
                  </span>
                  <span className={styles.partyName}>{transfer.buyer}</span>
                </div>
                <div className={styles.partyCol}>
                  <span className={styles.partiesLabel}>
                    <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                    </svg>
                    Seller
                  </span>
                  <span className={styles.partyName}>{transfer.seller}</span>
                </div>
                <div className={styles.partyCol}>
                  <span className={styles.partiesLabel}>
                    <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                    Assigned Lawyer
                  </span>
                  <span className={styles.partyName}>{transfer.lawyer}</span>
                </div>
              </div>

              {/* ── Badges Row ── */}
              <div className={styles.badgesRow}>
                <PaymentBadge status={transfer.paymentStatus} />
                <VerifyBadge status={transfer.verificationStatus} />
                <span className={styles.officerTag}>
                  <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  Officer: {transfer.officer}
                </span>
                <span className={styles.expectDate}>
                  Expected: {transfer.dateExpected}
                </span>
              </div>

              {/* ── Expand Toggle ── */}
              <button
                className={styles.expandToggle}
                onClick={() => toggleExpand(transfer.id)}
                aria-expanded={expandedId === transfer.id}
              >
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                  style={{ transform: expandedId === transfer.id ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>
                  <polyline points="6 9 12 15 18 9" />
                </svg>
                {expandedId === transfer.id ? 'Hide Transfer Timeline' : 'View Transfer Timeline'}
              </button>

              {/* ── Timeline (collapsible) ── */}
              {expandedId === transfer.id && (
                <div className={styles.timelineWrapper}>
                  <TransferTimeline transfer={transfer} />
                </div>
              )}

              {/* ── Action Buttons ── */}
              <div className={styles.actionsRow}>
                <button
                  className={styles.btnApprove}
                  onClick={() => {}}
                  disabled={transfer.status === 'Completed' || transfer.status === 'Rejected'}
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Approve Transfer
                </button>

                <button
                  className={styles.btnReject}
                  onClick={() => {}}
                  disabled={transfer.status === 'Completed' || transfer.status === 'Rejected'}
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                  Reject
                </button>

                <button
                  className={styles.btnInfo}
                  onClick={() => {}}
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  Request Information
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
