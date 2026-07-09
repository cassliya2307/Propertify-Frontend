import { useEffect, useState, useMemo } from 'react';
import { reportsService, propertiesService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton, PortalEmptyState } from '../portal/index.js';
import ReportCard from './components/ReportCard.jsx';
import styles from './OfficerReports.module.css';

const REPORT_TYPES = [
  { value: 'Inspection Report', label: 'Field Inspection Report' },
  { value: 'Ownership Report', label: 'Registry Ownership Report' },
  { value: 'Boundary Report', label: 'Boundary GIS Survey Report' },
  { value: 'Risk Assessment', label: 'Risk Assessment Report' }
];

function OfficerReports() {
  const [reports, setReports] = useState([]);
  const [properties, setProperties] = useState([]);
  const [selectedPropId, setSelectedPropId] = useState('');
  const [selectedType, setSelectedType] = useState('Inspection Report');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const repRes = await reportsService.list({ limit: 100 });
        if (repRes.success) setReports(repRes.data || []);

        const propRes = await propertiesService.list({ limit: 100 });
        if (propRes.success && propRes.data) {
          setProperties(propRes.data);
          if (propRes.data.length > 0) {
            setSelectedPropId(propRes.data[0].id);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const handleGenerateReport = async () => {
    if (!selectedPropId) return;
    setIsGenerating(true);
    const targetProp = properties.find(p => p.id === selectedPropId);

    try {
      const res = await reportsService.generate({
        propertyId: selectedPropId,
        propertyName: `${targetProp?.title || 'Unknown Property'} (${selectedType})`,
        type: selectedType,
        status: 'completed',
        auditSummary: `GPS boundary logs check matches registry coordinates vectors for ${targetProp?.city}.`
      });

      if (res.success && res.data) {
        setReports(prev => [res.data, ...prev]);
        alert(`Verification Report type "${selectedType}" generated successfully.`);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to generate report.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = (id) => {
    alert(`Downloading PDF verification report (Ref: ${id})...`);
  };

  const filteredReports = useMemo(() => {
    return reports.filter(r =>
      r.propertyName?.toLowerCase().includes(search.toLowerCase()) ||
      r.id?.toLowerCase().includes(search.toLowerCase())
    );
  }, [reports, search]);

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Verification Reports"
        subtitle="Generate coordinates peg certificates, audit details logs, and export PDF reports."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : (
        <div className={styles.content}>
          {/* Top panel: Generate report */}
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Generate Verification Report</h3>
            <p className={styles.cardSubtitle}>Generate coordinate match reports for registered property files</p>
            
            <div className={styles.generateRow}>
              <div className={styles.selectWrapper}>
                <label htmlFor="reportPropertySelect" className={styles.label}>Select Property Asset</label>
                <select
                  id="reportPropertySelect"
                  value={selectedPropId}
                  onChange={e => setSelectedPropId(e.target.value)}
                  className={styles.select}
                >
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.city})
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.selectWrapper}>
                <label htmlFor="reportTypeSelect" className={styles.label}>Report Category</label>
                <select
                  id="reportTypeSelect"
                  value={selectedType}
                  onChange={e => setSelectedType(e.target.value)}
                  className={styles.select}
                >
                  {REPORT_TYPES.map(t => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>

              <button
                className={styles.generateBtn}
                onClick={handleGenerateReport}
                disabled={isGenerating || !selectedPropId}
              >
                {isGenerating ? 'Generating...' : 'Generate Report'}
              </button>
            </div>
          </div>

          {/* History list */}
          <div className={styles.historySection}>
            <div className={styles.historyHeader}>
              <h3 className={styles.cardTitle}>Reports History Logs</h3>
              <input
                type="search"
                placeholder="Search reports by asset name..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className={styles.searchInput}
              />
            </div>

            {filteredReports.length === 0 ? (
              <PortalEmptyState
                title="No reports match search"
                description="Try refining your query or generate a new report above."
              />
            ) : (
              <div className={styles.grid}>
                {filteredReports.map(r => (
                  <ReportCard
                    key={r.id}
                    report={r}
                    onDownload={handleDownload}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default OfficerReports;
