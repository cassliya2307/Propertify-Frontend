import React, { useState, useEffect } from 'react';
import { reportsService } from '../services/index.js';
import styles from './RegistryReports.module.css';

const REPORT_CARDS = [
  {
    id: 1,
    icon: '🏛️',
    title: 'Registry Report',
    description: 'Complete overview of all registered properties, titles, and ownership records in the registry.',
    lastGenerated: '2026-07-07 09:00',
    category: 'registry',
  },
  {
    id: 2,
    icon: '👤',
    title: 'Ownership Report',
    description: 'Detailed ownership chain analysis, transfer history, and current titleholder breakdown.',
    lastGenerated: '2026-07-06 14:30',
    category: 'ownership',
  },
  {
    id: 3,
    icon: '🗺️',
    title: 'Land Usage Report',
    description: 'Categorised land use analysis: residential, commercial, industrial, and agricultural zones.',
    lastGenerated: '2026-07-05 11:15',
    category: 'land_usage',
  },
  {
    id: 4,
    icon: '🔄',
    title: 'Transfer Report',
    description: 'All title transfers, deed assignments, and ownership change events within a selected period.',
    lastGenerated: '2026-07-04 08:45',
    category: 'transfer',
  },
  {
    id: 5,
    icon: '📊',
    title: 'Government Statistics',
    description: 'Aggregated statistics for government reporting: approvals, rejections, revenue, and SLA metrics.',
    lastGenerated: '2026-07-01 07:00',
    category: 'gov_stats',
  },
  {
    id: 6,
    icon: '📅',
    title: 'Monthly Summary',
    description: 'Month-end summary of all registry activities, certificates issued, and outstanding items.',
    lastGenerated: '2026-07-01 06:30',
    category: 'monthly',
  },
];

const HISTORY = [
  { id: 1, name: 'Registry Report — July 2026', generatedBy: 'Mrs. Chioma Eze', date: '2026-07-07 09:00', format: 'PDF', size: '3.2 MB' },
  { id: 2, name: 'Ownership Report Q2 2026', generatedBy: 'Mr. Babatunde Lawal', date: '2026-07-06 14:30', format: 'Excel', size: '1.8 MB' },
  { id: 3, name: 'Land Usage Report — Lagos', generatedBy: 'Engr. Samuel Dike', date: '2026-07-05 11:15', format: 'PDF', size: '4.7 MB' },
  { id: 4, name: 'Transfer Report — June 2026', generatedBy: 'Miss Adaeze Onyeka', date: '2026-07-04 08:45', format: 'Excel', size: '2.1 MB' },
  { id: 5, name: 'Government Statistics — H1 2026', generatedBy: 'Mr. Emeka Nwosu', date: '2026-07-01 07:00', format: 'PDF', size: '5.5 MB' },
  { id: 6, name: 'Monthly Summary — June 2026', generatedBy: 'Mrs. Chioma Eze', date: '2026-07-01 06:30', format: 'PDF', size: '2.4 MB' },
  { id: 7, name: 'Registry Report — June 2026', generatedBy: 'Mr. Babatunde Lawal', date: '2026-06-30 16:00', format: 'Excel', size: '3.0 MB' },
  { id: 8, name: 'Ownership Report — FCT Abuja', generatedBy: 'Engr. Samuel Dike', date: '2026-06-28 10:20', format: 'PDF', size: '1.6 MB' },
];

export default function RegistryReports() {
  const [generatingId, setGeneratingId] = useState(null);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    reportsService.list().catch(() => {}).finally(() => setLoading(false));
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleExport = (card, format) => {
    setGeneratingId(`${card.id}-${format}`);
    setTimeout(() => {
      setGeneratingId(null);
      showToast(`✓ ${card.title} exported as ${format} successfully`);
    }, 1500);
  };

  const handleDownload = (report) => {
    showToast(`⬇ Downloading "${report.name}" (${report.size})`);
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.title}>Reports</h1>
        <p className={styles.subtitle}>
          Generate, export and download comprehensive land registry reports for official use
        </p>
      </div>

      {/* Report Cards Grid */}
      {loading ? (
        <div className={styles.loadingState}>
          <div className={styles.spinner}></div>
          <p>Loading report templates...</p>
        </div>
      ) : (
        <div className={styles.reportsGrid}>
          {REPORT_CARDS.map((card) => (
            <div key={card.id} className={styles.reportCard}>
              <div className={styles.cardIcon}>{card.icon}</div>
              <div className={styles.cardBody}>
                <h3 className={styles.cardTitle}>{card.title}</h3>
                <p className={styles.cardDesc}>{card.description}</p>
                <p className={styles.lastGen}>
                  <span className={styles.lastGenLabel}>Last generated:</span> {card.lastGenerated}
                </p>
                <div className={styles.cardActions}>
                  <button
                    className={styles.btnPdf}
                    disabled={generatingId === `${card.id}-PDF`}
                    onClick={() => handleExport(card, 'PDF')}
                  >
                    {generatingId === `${card.id}-PDF` ? '⏳ Generating...' : '↓ Export PDF'}
                  </button>
                  <button
                    className={styles.btnExcel}
                    disabled={generatingId === `${card.id}-Excel`}
                    onClick={() => handleExport(card, 'Excel')}
                  >
                    {generatingId === `${card.id}-Excel` ? '⏳ Generating...' : '↓ Export Excel'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Generated Report History */}
      <div className={styles.historySection}>
        <h2 className={styles.historyTitle}>Generated Report History</h2>
        <div className={styles.historyTableWrapper}>
          <table className={styles.historyTable}>
            <thead>
              <tr>
                <th>Report Name</th>
                <th>Generated By</th>
                <th>Date</th>
                <th>Format</th>
                <th>Size</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {HISTORY.map((report) => (
                <tr key={report.id}>
                  <td className={styles.reportNameCell}>
                    <span className={styles.reportNameIcon}>
                      {report.format === 'PDF' ? '📄' : '📊'}
                    </span>
                    {report.name}
                  </td>
                  <td>{report.generatedBy}</td>
                  <td className={styles.dateCell}>{report.date}</td>
                  <td>
                    <span className={`${styles.formatBadge} ${report.format === 'PDF' ? styles.pdf : styles.excel}`}>
                      {report.format}
                    </span>
                  </td>
                  <td className={styles.sizeCell}>{report.size}</td>
                  <td>
                    <button
                      className={styles.downloadBtn}
                      onClick={() => handleDownload(report)}
                    >
                      ↓ Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Toast */}
      {toast && <div className={styles.toast}>{toast}</div>}
    </div>
  );
}
