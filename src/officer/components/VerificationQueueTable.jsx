import RiskBadge from './RiskBadge.jsx';
import styles from './VerificationQueueTable.module.css';

export default function VerificationQueueTable({ cases = [], onSelectCase, onApprove, onReject }) {
  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Property</th>
            <th>Owner / Seller</th>
            <th>Buyer / Client</th>
            <th>Priority</th>
            <th>Current Stage</th>
            <th>Assigned Officer</th>
            <th>Date Assigned</th>
            <th>Expected Completion</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {cases.map(c => {
            const pId = c.propertyId || c.id;
            const pName = c.propertyName || 'Lekki Plot 14';
            const owner = c.ownerName || 'Verified Seller';
            const buyer = c.buyerName || 'Verified Buyer';
            const priority = c.priority || 'Medium';
            const stage = c.status || 'pending';
            const officer = c.officerName || 'Officer Agent';
            const dateAssigned = c.dateSubmitted || '2026-07-01';
            const expectedCompletion = c.dueDate || '2026-07-15';

            return (
              <tr key={c.id} className={styles.row}>
                <td>
                  <strong className={styles.propName} onClick={() => onSelectCase && onSelectCase(c.id)}>
                    {pName}
                  </strong>
                  <span className={styles.subtext}>ID: #{pId}</span>
                </td>
                <td>{owner}</td>
                <td>{buyer}</td>
                <td>
                  <RiskBadge riskLevel={priority} />
                </td>
                <td>
                  <span className={`${styles.stageBadge} ${styles[`stage_${stage.toLowerCase()}`]}`}>
                    {stage.toUpperCase()}
                  </span>
                </td>
                <td>{officer}</td>
                <td>{new Date(dateAssigned).toLocaleDateString()}</td>
                <td>{new Date(expectedCompletion).toLocaleDateString()}</td>
                <td style={{ textAlign: 'right' }}>
                  <div className={styles.actionsCell}>
                    <button
                      className={styles.viewBtn}
                      onClick={() => onSelectCase && onSelectCase(c.id)}
                    >
                      Audit Details
                    </button>
                    {stage !== 'verified' && stage !== 'completed' && (
                      <>
                        <button
                          className={styles.approveBtn}
                          onClick={() => onApprove && onApprove(c.id)}
                        >
                          Approve
                        </button>
                        <button
                          className={styles.rejectBtn}
                          onClick={() => onReject && onReject(c.id)}
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
