import PortalHeader from '../portal/PortalHeader.jsx';
import OwnershipTimeline from './components/OwnershipTimeline.jsx';
import styles from './LawyerOwnership.module.css';

function LawyerOwnership() {
  const handleApprove = () => {
    alert('Chain of Title successfully verified. Submitting Registry approval certificate.');
  };

  const handleReject = () => {
    alert('Chain of Title trace rejected due to signature matches failures.');
  };

  const handleEscalate = () => {
    alert('Case escalated to Court Records Administrator for manual file validation.');
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Registry ownership trace"
        subtitle="Confirm original title deed grants, trace historical transfers, and flag encumbrances."
      />

      <div className={styles.content}>
        <OwnershipTimeline
          encumbrances="No active litigations detected. One mortgage caution note filed in 2021 was cleared."
          onApprove={handleApprove}
          onReject={handleReject}
          onEscalate={handleEscalate}
        />
      </div>
    </div>
  );
}

export default LawyerOwnership;
