import { useEffect, useState } from 'react';
import { reportsService, propertiesService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton, PortalEmptyState } from '../portal/index.js';
import ReportCard from './components/ReportCard.jsx';
import styles from './InspectorReports.module.css';

function InspectorReports() {
  const [reports, setReports] = useState([]);
  const [properties, setProperties] = useState([]);
  const [selectedPropId, setSelectedPropId] = useState('');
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

  const handleGenerate = async () => {
    if (!selectedPropId) return;
    setIsGenerating(true);
    const targetProp = properties.find(p => p.id === selectedPropId);

    try {
      const res = await reportsService.generate({
        propertyId: selectedPropId,
        propertyName: targetProp?.title || 'Unknown Property',
        type: 'Inspection Report',
        status: 'draft',
        auditSummary: 'GPS coordinate pegs physical validation checklist report.'
      });

      if (res.success && res.data) {
        setReports(prev => [res.data, ...prev]);
        alert('Inspection Report generated successfully.');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to generate report.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = (id) => {
    alert(`Downloading inspection report PDF packet: #${id}`);
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Field Inspection Reports"
        subtitle="Compile boundary audits, property condition reports, risk reviews, and export PDF sheets."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : (
        <div className={styles.content}>
          {/* Creator card */}
          <div className={styles.creatorCard}>
            <h3 className={styles.cardTitle}>Compile New Field Report</h3>
            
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

              <button
                className={styles.genBtn}
                onClick={handleGenerate}
                disabled={isGenerating || !selectedPropId}
              >
                {isGenerating ? 'Compiling...' : 'Generate Report'}
              </button>
            </div>
          </div>

          {/* History */}
          <div className={styles.historyCard}>
            <h3 className={styles.cardTitle}>Inspection Report History</h3>
            {reports.length === 0 ? (
              <PortalEmptyState
                title="No reports compiled"
                description="Please select a property asset above and click Compile to get started."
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

export default InspectorReports;
