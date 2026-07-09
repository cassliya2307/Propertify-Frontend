import React, { useState, useEffect } from 'react';
import { documentsService, propertiesService } from '../services/index.js';
import CertificateCard from './components/CertificateCard.jsx';
import styles from './RegistryCertificates.module.css';

const CERT_TYPES = ['All', 'C of O', 'Digital Title', 'Ownership Certificate', 'Registry Extract'];

const generateRef = () =>
  'CERT-' + Math.random().toString(36).toUpperCase().slice(2, 6) + '-' + Date.now().toString().slice(-5);

const SAMPLE_CERTIFICATES = [
  {
    id: 1,
    type: 'C of O',
    propertyName: 'Lekki Phase 1 Plot 45B',
    ownerName: 'Adebayo Oluwaseun',
    referenceNumber: 'CERT-LEKK-78234',
    issueDate: '2024-03-15',
    expiryDate: '2034-03-15',
    status: 'Active',
    lga: 'Eti-Osa',
    state: 'Lagos',
    area: '650 sqm',
  },
  {
    id: 2,
    type: 'Digital Title',
    propertyName: 'Victoria Island Commercial Complex',
    ownerName: 'Emeka Okonkwo & Sons Ltd',
    referenceNumber: 'CERT-VICT-34521',
    issueDate: '2023-11-20',
    expiryDate: '2033-11-20',
    status: 'Active',
    lga: 'Eti-Osa',
    state: 'Lagos',
    area: '1,200 sqm',
  },
  {
    id: 3,
    type: 'Ownership Certificate',
    propertyName: 'Ikoyi Residential Estate Block C',
    ownerName: 'Ngozi Amaka Obi',
    referenceNumber: 'CERT-IKOY-90112',
    issueDate: '2022-07-08',
    expiryDate: '2024-07-08',
    status: 'Expired',
    lga: 'Eti-Osa',
    state: 'Lagos',
    area: '450 sqm',
  },
  {
    id: 4,
    type: 'Registry Extract',
    propertyName: 'Abuja FCT Maitama Plot 12',
    ownerName: 'Ibrahim Musa Aliyu',
    referenceNumber: 'CERT-ABUJ-22987',
    issueDate: '2024-01-05',
    expiryDate: '2034-01-05',
    status: 'Active',
    lga: 'Abuja Municipal',
    state: 'FCT',
    area: '800 sqm',
  },
  {
    id: 5,
    type: 'C of O',
    propertyName: 'Port Harcourt GRA Phase 2',
    ownerName: 'Chukwuemeka Nwosu',
    referenceNumber: 'CERT-PHAL-55643',
    issueDate: '2023-05-30',
    expiryDate: '2033-05-30',
    status: 'Active',
    lga: 'Port Harcourt',
    state: 'Rivers',
    area: '550 sqm',
  },
  {
    id: 6,
    type: 'Digital Title',
    propertyName: 'Kano Industrial Estate Lot 7',
    ownerName: 'Fatima Bello Abdullahi',
    referenceNumber: 'CERT-KANO-13076',
    issueDate: '2021-09-14',
    expiryDate: '2023-09-14',
    status: 'Expired',
    lga: 'Nassarawa',
    state: 'Kano',
    area: '2,000 sqm',
  },
];

export default function RegistryCertificates() {
  const [certificates, setCertificates] = useState(SAMPLE_CERTIFICATES);
  const [activeTab, setActiveTab] = useState('All');
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    type: 'C of O',
    propertyName: '',
    ownerName: '',
    referenceNumber: generateRef(),
    issueDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    setLoading(true);
    Promise.all([documentsService.list(), propertiesService.list()])
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total: certificates.length,
    active: certificates.filter((c) => c.status === 'Active').length,
    expired: certificates.filter((c) => c.status === 'Expired').length,
  };

  const filtered = certificates.filter((c) => {
    const matchTab = activeTab === 'All' || c.type === activeTab;
    const matchSearch =
      !search ||
      c.propertyName.toLowerCase().includes(search.toLowerCase()) ||
      c.ownerName.toLowerCase().includes(search.toLowerCase()) ||
      c.referenceNumber.toLowerCase().includes(search.toLowerCase());
    const issueTs = new Date(c.issueDate).getTime();
    const matchFrom = !dateFrom || issueTs >= new Date(dateFrom).getTime();
    const matchTo = !dateTo || issueTs <= new Date(dateTo).getTime();
    return matchTab && matchSearch && matchFrom && matchTo;
  });

  const handleFormChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleGenerate = (e) => {
    e.preventDefault();
    const expiryYear = new Date(form.issueDate);
    expiryYear.setFullYear(expiryYear.getFullYear() + 10);
    const newCert = {
      id: Date.now(),
      type: form.type,
      propertyName: form.propertyName,
      ownerName: form.ownerName,
      referenceNumber: form.referenceNumber,
      issueDate: form.issueDate,
      expiryDate: expiryYear.toISOString().split('T')[0],
      status: 'Active',
      lga: 'Lagos Island',
      state: 'Lagos',
      area: 'N/A',
    };
    setCertificates((prev) => [newCert, ...prev]);
    setForm({
      type: 'C of O',
      propertyName: '',
      ownerName: '',
      referenceNumber: generateRef(),
      issueDate: new Date().toISOString().split('T')[0],
    });
    setShowForm(false);
  };

  return (
    <div className={styles.container}>
      {/* Page Header */}
      <div className={styles.headerRow}>
        <div className={styles.header}>
          <h1 className={styles.title}>Certificates</h1>
          <p className={styles.subtitle}>
            Manage, issue and track all land registry certificates across Nigeria
          </p>
        </div>
        <button
          className={styles.generateBtn}
          onClick={() => setShowForm((v) => !v)}
        >
          {showForm ? '✕ Cancel' : '+ Generate New Certificate'}
        </button>
      </div>

      {/* Stats Row */}
      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <span className={styles.statNum}>{stats.total}</span>
          <span className={styles.statLabel}>Total Issued</span>
        </div>
        <div className={`${styles.statCard} ${styles.greenCard}`}>
          <span className={`${styles.statNum} ${styles.green}`}>{stats.active}</span>
          <span className={styles.statLabel}>Active</span>
        </div>
        <div className={`${styles.statCard} ${styles.redCard}`}>
          <span className={`${styles.statNum} ${styles.red}`}>{stats.expired}</span>
          <span className={styles.statLabel}>Expired</span>
        </div>
      </div>

      {/* Generate Form Panel */}
      {showForm && (
        <div className={styles.generateForm}>
          <h3 className={styles.formTitle}>Generate New Certificate</h3>
          <form onSubmit={handleGenerate}>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Certificate Type</label>
                <select
                  className={styles.select}
                  name="type"
                  value={form.type}
                  onChange={handleFormChange}
                >
                  {CERT_TYPES.filter((t) => t !== 'All').map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Property Name</label>
                <input
                  className={styles.input}
                  type="text"
                  name="propertyName"
                  value={form.propertyName}
                  onChange={handleFormChange}
                  placeholder="e.g. Lekki Phase 1 Plot 22"
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Owner Name</label>
                <input
                  className={styles.input}
                  type="text"
                  name="ownerName"
                  value={form.ownerName}
                  onChange={handleFormChange}
                  placeholder="Full legal name of owner"
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Reference Number (Auto-generated)</label>
                <input
                  className={`${styles.input} ${styles.readOnly}`}
                  type="text"
                  name="referenceNumber"
                  value={form.referenceNumber}
                  readOnly
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Issue Date</label>
                <input
                  className={styles.input}
                  type="date"
                  name="issueDate"
                  value={form.issueDate}
                  onChange={handleFormChange}
                  required
                />
              </div>
            </div>
            <button type="submit" className={styles.generateSubmitBtn}>
              ✓ Generate Certificate
            </button>
          </form>
        </div>
      )}

      {/* Filter Tabs */}
      <div className={styles.tabs}>
        {CERT_TYPES.map((t) => (
          <button
            key={t}
            className={`${styles.tabBtn} ${activeTab === t ? styles.active : ''}`}
            onClick={() => setActiveTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className={styles.toolbar}>
        <input
          className={styles.searchInput}
          type="text"
          placeholder="🔍  Search by property, owner or reference number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className={styles.dateRange}>
          <span className={styles.dateLabel}>From</span>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className={styles.dateInput}
          />
          <span className={styles.dateLabel}>To</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className={styles.dateInput}
          />
          {(dateFrom || dateTo) && (
            <button
              className={styles.clearDate}
              onClick={() => { setDateFrom(''); setDateTo(''); }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Result Count */}
      <p className={styles.resultCount}>
        Showing <strong>{filtered.length}</strong> certificate{filtered.length !== 1 ? 's' : ''}
      </p>

      {/* Certificate Grid */}
      {loading ? (
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>Loading certificates...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>📄</span>
          <h3>No certificates found</h3>
          <p>Try adjusting your search filters or generate a new certificate.</p>
        </div>
      ) : (
        <div className={styles.certsGrid}>
          {filtered.map((cert) => (
            <CertificateCard key={cert.id} certificate={cert} />
          ))}
        </div>
      )}
    </div>
  );
}
