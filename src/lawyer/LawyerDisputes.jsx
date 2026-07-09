import { useState } from 'react';
import PortalHeader from '../portal/PortalHeader.jsx';
import DisputeCard from './components/DisputeCard.jsx';
import styles from './LawyerDisputes.module.css';

const INITIAL_DISPUTES = [
  { id: '1', propertyName: 'Lekki Gardens Plot 14', parties: 'Seller Owner vs State Government', issue: 'Overlapping coordinate boundary peg matching claims', status: 'open', resolution: 'Under negotiation' },
  { id: '2', propertyName: 'Ikoyi Crown Estate', parties: 'Bank Escrow vs Previous Tenant', issue: 'Unlawful occupancy and signature certificate fraud claims', status: 'open', resolution: 'Under court review' }
];

function LawyerDisputes() {
  const [disputes, setDisputes] = useState(INITIAL_DISPUTES);

  const handleResolve = (id) => {
    setDisputes(prev =>
      prev.map(d => (d.id === id ? { ...d, status: 'resolved', resolution: 'Court Consent Judgment Filed' } : d))
    );
    alert(`Dispute #${id} resolved successfully.`);
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Dispute Cases"
        subtitle="Manage land boundary contestations, tenancy disputes, and court litigation encumbrances."
      />

      <div className={styles.grid}>
        {disputes.map(disp => (
          <DisputeCard
            key={disp.id}
            dispute={disp}
            onResolve={handleResolve}
          />
        ))}
      </div>
    </div>
  );
}

export default LawyerDisputes;
