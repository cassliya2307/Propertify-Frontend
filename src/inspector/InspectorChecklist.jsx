import { useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import PortalHeader from '../portal/PortalHeader.jsx';
import ChecklistItem from './components/ChecklistItem.jsx';
import InspectionProgress from './components/InspectionProgress.jsx';
import styles from './InspectorChecklist.module.css';

const DEFAULT_CHECKLIST = [
  { id: '1', label: 'Ownership Sign Check', status: 'pending', notes: '' },
  { id: '2', label: 'Boundary Check (Pillars & Pegs)', status: 'pending', notes: '' },
  { id: '3', label: 'Building Structural Condition', status: 'pending', notes: '' },
  { id: '4', label: 'Utilities Hookup Status (Power/Water)', status: 'pending', notes: '' },
  { id: '5', label: 'Road Access Clearance', status: 'pending', notes: '' },
  { id: '6', label: 'Occupancy Verification (Tenants/Empty)', status: 'pending', notes: '' },
  { id: '7', label: 'Neighborhood Dispute Audits', status: 'pending', notes: '' },
  { id: '8', label: 'Environmental Risks (Flooding/Erosion)', status: 'pending', notes: '' },
  { id: '9', label: 'Security & Gated Infrastructure', status: 'pending', notes: '' }
];

function InspectorChecklist() {
  const { id } = useParams();
  const [checklist, setChecklist] = useState(DEFAULT_CHECKLIST);

  const handleItemChange = (itemId, data) => {
    setChecklist(prev =>
      prev.map(item => (item.id === itemId ? { ...item, ...data } : item))
    );
  };

  const completedCount = useMemo(() => {
    return checklist.filter(item => item.status !== 'pending').length;
  }, [checklist]);

  const handleSaveDraft = () => {
    alert('Inspection draft saved to offline-ready state storage.');
  };

  const handleSubmit = () => {
    alert(`Survey checklist successfully certified (${completedCount}/9 items completed). Passing report to Verification Officer.`);
    window.location.href = '/inspector';
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Physical Inspection Checklist"
        subtitle="Complete surveyor site verification metrics, flag anomalies, and attach notes."
      />

      <div className={styles.progressSection}>
        <InspectionProgress current={completedCount} total={9} />
      </div>

      <div className={styles.checklistGrid}>
        {checklist.map(item => (
          <ChecklistItem
            key={item.id}
            item={item}
            onChange={handleItemChange}
          />
        ))}
      </div>

      <div className={styles.actionRow}>
        <button className={styles.draftBtn} onClick={handleSaveDraft}>
          Save Draft
        </button>
        <button
          className={styles.submitBtn}
          onClick={handleSubmit}
          disabled={completedCount < 9}
        >
          Submit Inspection
        </button>
      </div>
    </div>
  );
}

export default InspectorChecklist;
