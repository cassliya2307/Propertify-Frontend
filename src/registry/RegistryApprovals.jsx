import React, { useState, useEffect, useCallback } from 'react';
import { verificationService, trustScoreService } from '../services/index.js';
import ApprovalPanel from './components/ApprovalPanel.jsx';
import styles from './RegistryApprovals.module.css';

const FILTER_TABS = [
  'All',
  'Ownership Validation',
  'Legal Review',
  'Inspection Approval',
  'Trust Score Review',
  'Document Review',
  'Payment Verification',
];

const SAMPLE_APPROVALS = [
  {
    id: 1,
    type: 'Ownership Validation',
    propertyName: 'Lekki Phase 3 Plot B',
    applicantName: 'Oluwafemi Adeyemi',
    submittedDate: '2026-07-06',
    priority: 'High',
    status: 'Pending',
    description: 'Ownership transfer validation for residential plot. Original C of O and survey plan submitted.',
    documents: ['Deed of Assignment', 'Survey Plan', 'C of O Copy'],
    assignedOfficer: 'Mrs. Chioma Eze',
    trustScore: 82,
    lga: 'Eti-Osa',
    state: 'Lagos',
  },
  {
    id: 2,
    type: 'Legal Review',
    propertyName: 'Victoria Island Commercial Property',
    applicantName: 'Zenith Properties Ltd.',
    submittedDate: '2026-07-05',
    priority: 'Medium',
    status: 'Pending',
    description: 'Legal due diligence review for commercial property purchase. Power of Attorney documents require examination.',
    documents: ['Power of Attorney', 'CAC Documents', 'Tax Clearance', 'Survey Report'],
    assignedOfficer: 'Mr. Babatunde Lawal',
    trustScore: 74,
    lga: 'Eti-Osa',
    state: 'Lagos',
  },
  {
    id: 3,
    type: 'Inspection Approval',
    propertyName: 'Ikoyi Residential Estate Block D',
    applicantName: 'Amaka Okafor',
    submittedDate: '2026-07-04',
    priority: 'Low',
    status: 'Pending',
    description: 'Physical inspection certificate required for title upgrade. Site visit completed on 2026-07-02.',
    documents: ['Inspection Report', 'Building Plan', 'LASG Approval Letter'],
    assignedOfficer: 'Engr. Samuel Dike',
    trustScore: 91,
    lga: 'Eti-Osa',
    state: 'Lagos',
  },
  {
    id: 4,
    type: 'Trust Score Review',
    propertyName: 'Abuja FCT Asokoro Terrace',
    applicantName: 'Mallam Bello Ibrahim',
    submittedDate: '2026-07-03',
    priority: 'High',
    status: 'Pending',
    description: 'Trust score fell below threshold after inconsistency detected in ownership chain. Manual review required.',
    documents: ['Previous Title Deed', 'NIN Verification', 'Bank Statement'],
    assignedOfficer: 'Mr. Emeka Nwosu',
    trustScore: 48,
    lga: 'Abuja Municipal',
    state: 'FCT',
  },
  {
    id: 5,
    type: 'Payment Verification',
    propertyName: 'Port Harcourt GRA Phase 3',
    applicantName: 'Rivers Development Corp.',
    submittedDate: '2026-07-07',
    priority: 'Medium',
    status: 'Pending',
    description: 'Registry fee payment confirmation required before title registration can proceed.',
    documents: ['Payment Receipt', 'Bank Transfer Confirmation', 'Application Form'],
    assignedOfficer: 'Miss Adaeze Onyeka',
    trustScore: 88,
    lga: 'Port Harcourt',
    state: 'Rivers',
  },
];

export default function RegistryApprovals() {
  const [approvals, setApprovals] = useState(SAMPLE_APPROVALS);
  const [activeTab, setActiveTab] = useState('All');
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([verificationService.list(), trustScoreService.list()])
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const handleApprove = useCallback((id) => {
    setApprovals((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'Approved' } : a))
    );
    showToast('✓ Approval granted successfully', 'success');
  }, [showToast]);

  const handleReject = useCallback((id) => {
    setApprovals((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'Rejected' } : a))
    );
    showToast('✕ Application has been rejected', 'error');
  }, [showToast]);

  const handleEscalate = useCallback((id) => {
    setApprovals((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'Escalated' } : a))
    );
    showToast('⬆ Case escalated to senior officer', 'warning');
  }, [showToast]);

  const filtered = approvals.filter(
    (a) => activeTab === 'All' || a.type === activeTab
  );

  const stats = {
    pending: approvals.filter((a) => a.status === 'Pending').length,
    approvedToday: approvals.filter((a) => a.status === 'Approved').length,
    escalated: approvals.filter((a) => a.status === 'Escalated').length,
    avgResponse: '4.2 hrs',
  };

  return (
    <div className={styles.container}>
      {/* Page Header */}
      <div className={styles.header}>
        <h1 className={styles.title}>Approvals</h1>
        <p className={styles.subtitle}>
          Ownership Validation — Legal, Inspection &amp; Trust Review
        </p>
      </div>

      {/* Stats Row */}
      <div className={styles.statsRow}>
        <div className={`${styles.statCard} ${styles.orange}`}>
          <span className={styles.statNum}>{stats.pending}</span>
          <span className={styles.statLabel}>Pending</span>
        </div>
        <div className={`${styles.statCard} ${styles.green}`}>
          <span className={styles.statNum}>{stats.approvedToday}</span>
          <span className={styles.statLabel}>Approved Today</span>
        </div>
        <div className={`${styles.statCard} ${styles.red}`}>
          <span className={styles.statNum}>{stats.escalated}</span>
          <span className={styles.statLabel}>Escalated</span>
        </div>
        <div className={`${styles.statCard} ${styles.blue}`}>
          <span className={styles.statNum}>{stats.avgResponse}</span>
          <span className={styles.statLabel}>Avg Response Time</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className={styles.tabs}>
        {FILTER_TABS.map((tab) => (
          <button
            key={tab}
            className={`${styles.tabBtn} ${activeTab === tab ? styles.active : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
            {tab === 'All' && (
              <span className={styles.tabCount}>{approvals.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* Approvals List */}
      {loading ? (
        <div className={styles.loadingState}>
          <div className={styles.spinner}></div>
          <p>Loading approvals...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className={styles.emptyState}>
          <span>✅</span>
          <h3>All clear!</h3>
          <p>No approvals pending in this category.</p>
        </div>
      ) : (
        <div className={styles.approvalsList}>
          {filtered.map((approval) => (
            <ApprovalPanel
              key={approval.id}
              approval={approval}
              onApprove={() => handleApprove(approval.id)}
              onReject={() => handleReject(approval.id)}
              onEscalate={() => handleEscalate(approval.id)}
            />
          ))}
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`${styles.toast} ${
            toast.type === 'error'
              ? styles.toastError
              : toast.type === 'warning'
              ? styles.toastWarning
              : styles.toastSuccess
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
