import { useEffect, useState } from 'react';
import { reportsService, propertiesService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton, PortalEmptyState } from '../portal/index.js';
import ReportCard from '../inspector/components/ReportCard.jsx';
import styles from './LawyerReports.module.css';

function LawyerReports() {
  const [reports, setReports] = useState([]);
  const [properties, setProperties] = useState([]);
  const [selectedPropId, setSelectedPropId] = useState('');
  const [reportType, setReportType] = useState('Legal Opinion');
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const repRes = await reportsService.list({ limit: 100 });
        if (repRes.success && repRes.data) {
          const types = ['Legal Opinion', 'Transfer Report', 'Ownership Report', 'Risk Report'];
          const mapped = repRes.data.map((item, idx) => ({
            ...item,
            type: types[idx % types.length]
          }));
          setReports(mapped);
        }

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

  const handleGenerate = async () => {
    if (!selectedPropId) return;
    setIsGenerating(true);
    const targetProp = properties.find(p => p.id === selectedPropId);

    try {
      const res = await reportsService.generate({
        propertyId: selectedPropId,
        propertyName: targetProp?.title || 'Unknown Property',
        type: reportType,
        status: 'draft',
        auditSummary: `${reportType} compiled by legal audit practitioner.`
      });

      if (res.success && res.data) {
        setReports(prev => [res.data, ...prev]);
        alert('Legal Opinion Report compiled successfully.');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to generate report.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = (id) => {
    alert(`Downloading PDF certificate package: #${id}`);
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Legal Opinions & Audits"
        subtitle="Compile certified legal audits, deed transfer status assessments, and download verified PDF certificates."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : (
        <div className={styles.content}>
          {/* Creator */}
          <div className={styles.creatorCard}>
            <h3 className={styles.cardTitle}>Compile New Opinion Statement</h3>
            
            <div className={styles.row}>
              <div className={styles.selectWrapper}>
                <label className={styles.label}>Select Property Asset</label>
                <select
                  value={selectedPropId}
                  onChange={e => setSelectedPropId(e.target.value)}
                  className={styles.select}
                >
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>{p.title} ({p.city})</option>
                  ))}
                </select>
              </div>

              <div className={styles.selectWrapper}>
                <label className={styles.label}>Report Category</label>
                <select
                  value={reportType}
                  onChange={e => setReportType(e.target.value)}
                  className={styles.select}
                >
                  <option value="Legal Opinion">Legal Opinion</option>
                  <option value="Transfer Report">Transfer Report</option>
                  <option value="Ownership Report">Ownership Report</option>
                  <option value="Risk Report">Risk Report</option>
                </select>
              </div>

              <button
                className={styles.genBtn}
                onClick={handleGenerate}
                disabled={isGenerating || !selectedPropId}
              >
                {isGenerating ? 'Compiling...' : 'Generate PDF'}
              </button>
            </div>
          </div>

          {/* List */}
          <div className={styles.historyCard}>
            <h3 className={styles.cardTitle}>Statement Logs History</h3>
            {reports.length === 0 ? (
              <PortalEmptyState
                title="No opinions compiled"
                description="Please select a property asset and click Generate to start."
              />
            ) : (
              <div className={styles.list}>
                {reports.map(r => (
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

export default LawyerReports;
