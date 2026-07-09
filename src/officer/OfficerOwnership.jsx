import PortalHeader from '../portal/PortalHeader.jsx';
import OwnershipTimeline from './components/OwnershipTimeline.jsx';
import styles from './OfficerOwnership.module.css';

function OfficerOwnership() {
  const handleApprove = () => {
    alert('Registry ownership trace approved. Transfer file passed to Title Registry.');
  };

  const handleReject = () => {
    alert('Registry ownership chain trace rejected. Filing flagged.');
  };

  const handleFlag = (id) => {
    alert(`Ownership record ID ${id} marked with litigation verification warning flag.`);
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Ownership Verification Registry"
        subtitle="Audit title deed lineages, previous owner transfer logs, and flags registry inconsistencies."
      />

      <div className={styles.content}>
        <OwnershipTimeline
          onApprove={handleApprove}
          onReject={handleReject}
          onFlag={handleFlag}
        />
      </div>
    </div>
  );
}

export default OfficerOwnership;
