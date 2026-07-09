import styles from './CaseCard.module.css';

export default function CaseCard({ caseItem, onClick }) {
  const {
    id,
    propertyName = 'Lekki Gardens Plot 14',
    buyerName = 'Buyer Client',
    sellerName = 'Seller Owner',
    status = 'pending',
    priority = 'High',
    dueDate = '2026-07-20',
    dateSubmitted = '2026-07-01'
  } = caseItem;

  return (
    <div className={styles.card} onClick={() => onClick && onClick(id)}>
      <div className={styles.header}>
        <span className={styles.idLabel}>ID: #{id}</span>
        <span className={`${styles.prio} ${styles[priority.toLowerCase()]}`}>{priority}</span>
      </div>

      <h4 className={styles.title}>{propertyName}</h4>

      <div className={styles.parties}>
        <div>
          <span className={styles.label}>Buyer</span>
          <span className={styles.val}>{buyerName}</span>
        </div>
        <div>
          <span className={styles.label}>Seller</span>
          <span className={styles.val}>{sellerName}</span>
        </div>
      </div>

      <div className={styles.footer}>
        <span className={styles.date}>Assigned: {new Date(dateSubmitted).toLocaleDateString()}</span>
        <span className={styles.deadline}>Deadline: {new Date(dueDate).toLocaleDateString()}</span>
      </div>
    </div>
  );
}
