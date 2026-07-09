import { useState, useMemo, useCallback, useEffect } from 'react';
import DashboardCard from '../components/DashboardCard.jsx';
import PropertyScoreTable from '../components/PropertyScoreTable.jsx';
import ScoreDetailsDrawer from '../components/ScoreDetailsDrawer.jsx';
import PropertyDrawer from '../components/PropertyDrawer.jsx'; // Reuse PropertyDrawer for actions
import VerificationDrawer from '../components/VerificationDrawer.jsx'; // Reuse VerificationDrawer for actions
import { trustScoreService, propertiesService, verificationService } from '../../services/index.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import styles from './TrustScoresPage.module.css';

// Toast helper
function Toast({ message, type, onClose }) {
  return (
    <div className={`${styles.toast} ${styles[`toast_${type}`]}`}>
      {type === 'success' && (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      )}
      <span>{message}</span>
      <button className={styles.toastClose} onClick={onClose}>
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 6L6 18M6 6l12 12"/>
        </svg>
      </button>
    </div>
  );
}

const DEFAULT_FILTERS = {
  search: '',
  level: '',
  state: '',
  propertyType: ''
};

const STATES = ['Lagos', 'FCT Abuja', 'Rivers', 'Oyo', 'Kano'];

function TrustScoresPage() {
  const [scores, setScores] = useState([]);
  const [allScoresForStats, setAllScoresForStats] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [isLoading, setIsLoading] = useState(true);
  const [isBatchRunning, setIsBatchRunning] = useState(false);
  const [toast, setToast] = useState(null);

  // Modals & drawers
  const [drawerTarget, setDrawerTarget] = useState(null);
  const [viewPropertyTarget, setViewPropertyTarget] = useState(null);
  const [viewVerificationTarget, setViewVerificationTarget] = useState(null);

  const debouncedSearch = useDebounce(filters.search, 300);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadStats = useCallback(async () => {
    try {
      const res = await trustScoreService.list({ limit: 1000 });
      if (res.success) {
        setAllScoresForStats(res.data || []);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchScores = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await trustScoreService.list({
        search: debouncedSearch,
        level: filters.level,
        state: filters.state,
        propertyType: filters.propertyType,
        limit: 1000
      });
      if (res.success) {
        setScores(res.data || []);
      }
    } catch (err) {
      showToast(err.message || 'Failed to load property scores.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, filters, showToast]);

  useEffect(() => {
    fetchScores();
  }, [fetchScores]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Compute live KPIs
  const stats = useMemo(() => {
    const list = allScoresForStats;
    const avg = list.length === 0 ? 0 : Math.round(list.reduce((acc, s) => acc + s.score, 0) / list.length);
    return {
      average: avg,
      critical: list.filter(s => s.score < 30).length,
      high: list.filter(s => s.score >= 30 && s.score < 50).length,
      medium: list.filter(s => s.score >= 50 && s.score < 80).length,
      low: list.filter(s => s.score >= 80 && s.score < 90).length,
      excellent: list.filter(s => s.score >= 90).length,
      total: list.length
    };
  }, [allScoresForStats]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => setFilters(DEFAULT_FILTERS);

  const handleRefresh = useCallback(() => {
    fetchScores();
    loadStats();
    showToast('Trust Scores refreshed successfully.');
  }, [fetchScores, loadStats, showToast]);

  const handleRecalculateSingle = async (propertyId, newScore) => {
    // Local state sync
    setScores(prev => prev.map(s => s.propertyId === propertyId ? { ...s, score: newScore, level: newScore >= 80 ? 'Low Risk' : (newScore >= 50 ? 'Medium Risk' : 'High Risk'), updatedAt: new Date().toISOString() } : s));
    setAllScoresForStats(prev => prev.map(s => s.propertyId === propertyId ? { ...s, score: newScore, level: newScore >= 80 ? 'Low Risk' : (newScore >= 50 ? 'Medium Risk' : 'High Risk'), updatedAt: new Date().toISOString() } : s));
    showToast(`Recalculation complete. New Score: ${newScore}/100.`);
  };

  const handleBatchRecalculate = async () => {
    setIsBatchRunning(true);
    showToast('Running batch recalculation analysis across all properties...');
    setTimeout(() => {
      // Randomly offset scores by +/- 3 points to simulate audit mutations
      setScores(prev => prev.map(s => {
        const delta = Math.floor(Math.random() * 7) - 3;
        const nextScore = Math.max(0, Math.min(100, s.score + delta));
        return {
          ...s,
          score: nextScore,
          updatedAt: new Date().toISOString()
        };
      }));
      setAllScoresForStats(prev => prev.map(s => {
        const delta = Math.floor(Math.random() * 7) - 3;
        const nextScore = Math.max(0, Math.min(100, s.score + delta));
        return {
          ...s,
          score: nextScore,
          updatedAt: new Date().toISOString()
        };
      }));
      setIsBatchRunning(false);
      showToast('Batch analysis run completed successfully. Scores updated.');
    }, 2000);
  };

  const handleRecalculateTrigger = async (scoreItem) => {
    try {
      const res = await trustScoreService.recalculate(scoreItem.propertyId);
      if (res.success) {
        handleRecalculateSingle(scoreItem.propertyId, res.data.score);
      }
    } catch (err) {
      showToast('Recalculation failed.', 'error');
    }
  };

  const handleExportCSV = useCallback(() => {
    if (scores.length === 0) {
      showToast('No score records to export.', 'error');
      return;
    }
    const headers = ['Property ID', 'Property Title', 'Owner Name', 'Owner ID', 'Score', 'Risk Level', 'Verification Status', 'Last Updated'];
    const rows = scores.map(s => [
      s.propertyId,
      s.propertyName,
      s.ownerName,
      s.ownerId,
      s.score,
      s.level,
      s.status,
      s.updatedAt
    ]);
    const csvContent = [headers, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `propertify_trust_scores_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV export downloaded successfully.');
  }, [scores, showToast]);

  const handleOpenPropertyDrawer = async (scoreItem) => {
    try {
      const res = await propertiesService.getById(scoreItem.propertyId);
      if (res.success) setViewPropertyTarget(res.data);
    } catch (err) {
      showToast('Failed to open property details.', 'error');
    }
  };

  const handleOpenVerificationDrawer = async (scoreItem) => {
    try {
      const res = await verificationService.list({ limit: 100 });
      if (res.success) {
        const found = (res.data || []).find(v => v.propertyId === scoreItem.propertyId);
        if (found) {
          setViewVerificationTarget(found);
        } else {
          showToast('No verification requests found for this property.', 'error');
        }
      }
    } catch (err) {
      showToast('Failed to open verification workflow.', 'error');
    }
  };

  const hasActiveFilters = Object.values(filters).some(val => val !== '');

  // Custom calculations for charts
  const regionalAverages = useMemo(() => {
    const list = allScoresForStats;
    const statesList = ['Lagos', 'FCT Abuja', 'Rivers', 'Oyo', 'Kano'];
    return statesList.map(st => {
      const stateScores = list.filter(s => s.state === st);
      const avg = stateScores.length === 0 ? 0 : Math.round(stateScores.reduce((acc, s) => acc + s.score, 0) / stateScores.length);
      return { state: st, average: avg };
    });
  }, [allScoresForStats]);

  const scoreBuckets = useMemo(() => {
    const list = allScoresForStats;
    return [
      { label: '<30', count: list.filter(s => s.score < 30).length },
      { label: '30-50', count: list.filter(s => s.score >= 30 && s.score < 50).length },
      { label: '50-80', count: list.filter(s => s.score >= 50 && s.score < 80).length },
      { label: '80-90', count: list.filter(s => s.score >= 80 && s.score < 90).length },
      { label: '>=90', count: list.filter(s => s.score >= 90).length },
    ];
  }, [allScoresForStats]);

  const maxBucketCount = useMemo(() => {
    return Math.max(1, ...scoreBuckets.map(b => b.count));
  }, [scoreBuckets]);

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Trust Score Engine</h1>
          <p className={styles.pageSubtitle}>
            Analyze property credibility, ownership confidence, legal compliance, and risk indicators.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.refreshBtn} onClick={handleRefresh} title="Refresh score statistics">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
            </svg>
            Refresh
          </button>
          <button className={styles.exportBtn} onClick={handleExportCSV}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Export Report
          </button>
          <button className={styles.addBtn} onClick={handleBatchRecalculate} disabled={isBatchRunning}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
            </svg>
            {isBatchRunning ? 'Batch Recalculating...' : 'Run Batch Analysis'}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className={styles.kpiGrid}>
        <DashboardCard title="Average Trust Score" value={`${stats.average}/100`} color="blue" />
        <DashboardCard title="Low Risk / Excellent" value={(stats.excellent + stats.low).toString()} color="green" />
        <DashboardCard title="Medium Risk" value={stats.medium.toString()} color="yellow" />
        <DashboardCard title="High Risk" value={stats.high.toString()} color="orange" />
        <DashboardCard title="Critical" value={stats.critical.toString()} color="red" />
      </div>

      {/* Visualizations row */}
      <div className={styles.visualsRow}>
        {/* Score Distribution Chart (SVG Bar Chart) */}
        <div className={styles.chartCard}>
          <h3>Score Distribution</h3>
          <p className={styles.chartSubtitle}>Properties counts grouped by score margin buckets.</p>
          <div className={styles.barChartContainer}>
            <svg viewBox="0 0 300 160" width="100%" height="150" className={styles.barChartSvg}>
              {scoreBuckets.map((b, bi) => {
                const barHeight = (b.count / maxBucketCount) * 110;
                const xPos = 35 + bi * 52;
                const yPos = 130 - barHeight;
                return (
                  <g key={bi}>
                    {/* Bar rect */}
                    <rect
                      x={xPos}
                      y={yPos}
                      width="28"
                      height={barHeight}
                      fill="#2D6A4F"
                      rx="3"
                      className={styles.chartBar}
                    />
                    {/* Count label */}
                    <text x={xPos + 14} y={yPos - 6} textAnchor="middle" fontSize="10" fontWeight="600" fill="#14171A">
                      {b.count}
                    </text>
                    {/* Bucket label */}
                    <text x={xPos + 14} y="146" textAnchor="middle" fontSize="9" fill="#5B6360">
                      {b.label}
                    </text>
                  </g>
                );
              })}
              {/* Y axis baseline */}
              <line x1="20" y1="130" x2="290" y2="130" stroke="#E5E7E6" strokeWidth="1" />
            </svg>
          </div>
        </div>

        {/* Regional Averages Chart (SVG Horizontal progress bars) */}
        <div className={styles.chartCard}>
          <h3>Regional Averages</h3>
          <p className={styles.chartSubtitle}>Average audit score calculated by geographic layout.</p>
          <div className={styles.progressBars}>
            {regionalAverages.map((reg, ri) => (
              <div key={ri} className={styles.progRow}>
                <div className={styles.progHeader}>
                  <span className={styles.progLabel}>{reg.state}</span>
                  <span className={styles.progVal}>{reg.average}/100</span>
                </div>
                <div className={styles.progBar}>
                  <div
                    className={styles.progFill}
                    style={{ width: `${reg.average}%`, backgroundColor: reg.average >= 80 ? '#10B981' : (reg.average >= 50 ? '#F59E0B' : '#EF4444') }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Trend Over Time (SVG Area Path Chart) */}
        <div className={styles.chartCard}>
          <h3>Filing Audit Trend</h3>
          <p className={styles.chartSubtitle}>Calculated confidence score progression averages.</p>
          <div className={styles.areaChartContainer}>
            <svg viewBox="0 0 300 160" width="100%" height="150">
              {/* Draw area filled path */}
              <polygon
                points={`20,130 60,95 120,80 180,68 240,${130 - (stats.average - 20) * 1.1} 280,${130 - stats.average * 1.1} 280,130`}
                fill="rgba(45, 106, 79, 0.1)"
              />
              {/* Draw top trend line */}
              <path
                d={`M20,130 L60,95 L120,80 L180,68 L240,${130 - (stats.average - 20) * 1.1} L280,${130 - stats.average * 1.1}`}
                fill="none"
                stroke="#2D6A4F"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Data labels */}
              <text x="60" y="146" textAnchor="middle" fontSize="8" fill="#8A908D">Mar</text>
              <text x="120" y="146" textAnchor="middle" fontSize="8" fill="#8A908D">Apr</text>
              <text x="180" y="146" textAnchor="middle" fontSize="8" fill="#8A908D">May</text>
              <text x="260" y="146" textAnchor="middle" fontSize="8" fill="#8A908D">Current</text>

              {/* Data markers */}
              <circle cx="280" cy={130 - stats.average * 1.1} r="4" fill="#2D6A4F" />
            </svg>
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      <div className={styles.tableCard}>
        <div className={styles.tableCardHeader}>
          <div className={styles.filterToolbar}>
            <div className={styles.searchRow}>
              {/* Search */}
              <div className={styles.searchWrapper}>
                <svg className={styles.searchIcon} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
                <input
                  type="search"
                  className={styles.searchInput}
                  placeholder="Search scores by property name, owner, or ID..."
                  value={filters.search}
                  onChange={e => handleFilterChange('search', e.target.value)}
                />
              </div>

              {/* Level Select */}
              <select
                className={styles.select}
                value={filters.level}
                onChange={e => handleFilterChange('level', e.target.value)}
              >
                <option value="">All Risk Profiles</option>
                <option value="Low Risk">Low Risk</option>
                <option value="Medium Risk">Medium Risk</option>
                <option value="High Risk">High Risk</option>
              </select>

              {/* State Select */}
              <select
                className={styles.select}
                value={filters.state}
                onChange={e => handleFilterChange('state', e.target.value)}
              >
                <option value="">All States</option>
                {STATES.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>

              {/* Reset */}
              {hasActiveFilters && (
                <button className={styles.resetBtn} onClick={handleResetFilters}>
                  Reset
                </button>
              )}
            </div>

            <div className={styles.metaRow}>
              <span>Showing <strong>{scores.length}</strong> of <strong>{stats.total}</strong> property credibility audit files</span>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className={styles.loaderContainer}>
            <div className={styles.spinner} />
            <p className={styles.pageSubtitle}>Loading trust scores indices...</p>
          </div>
        ) : (
          <PropertyScoreTable
            scores={scores}
            onView={(s) => setDrawerTarget(s)}
            onRecalculate={handleRecalculateTrigger}
            onViewProperty={handleOpenPropertyDrawer}
            onViewDocuments={handleOpenPropertyDrawer} // Redirects to property detail documents tab
            onViewVerification={handleOpenVerificationDrawer}
            onGeneratePDF={(s) => {
              showToast(`PDF Summary Report generated for ${s.propertyName}.`);
            }}
          />
        )}
      </div>

      {/* Score Analytics Details Drawer */}
      {drawerTarget && (
        <ScoreDetailsDrawer
          scoreItem={drawerTarget}
          onClose={() => setDrawerTarget(null)}
          onRecalculate={handleRecalculateSingle}
        />
      )}

      {/* View Property Details Drawer (reused from properties) */}
      {viewPropertyTarget && (
        <PropertyDrawer
          property={viewPropertyTarget}
          initialTab="overview"
          onClose={() => setViewPropertyTarget(null)}
          onEdit={() => {}}
          onDelete={() => {}}
        />
      )}

      {/* View Verification Case Drawer (reused from verifications) */}
      {viewVerificationTarget && (
        <VerificationDrawer
          verification={viewVerificationTarget}
          onClose={() => setViewVerificationTarget(null)}
          onAssignOfficer={() => {}}
          onChangePriority={() => {}}
          onTogglePause={() => {}}
          onEscalate={() => {}}
          onApprove={() => {}}
          onReject={() => {}}
          onAddLog={() => {}}
        />
      )}

      {/* Toast Alert popup */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default TrustScoresPage;
