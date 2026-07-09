import styles from './CaseCard.module.css';

export default function CaseCard({ caseItem, onClick }) {
  const {
    id,
    propertyName = 'Lekki Duplex Block 4',
    buyerName = 'Verified Buyer',
    sellerName = 'Owner Seller',
    priority = 'Medium',
    dueDate = '2026-07-15',
    trustScore = 82,
    officerName
  } = caseItem;

  const prioClass = styles[`prio_${priority.toLowerCase()}`] || styles.prio_medium;

  return (
    <div className={styles.card} onClick={() => onClick && onClick(id)}>
      <div className={styles.header}>
        <span className={`${styles.prioBadge} ${prioClass}`}>{priority}</span>
        <span className={styles.scoreBadge}>Trust: {trustScore}</span>
      </div>

      <h4 className={styles.propertyName}>{propertyName}</h4>

      <div className={styles.parties}>
        <div>
          <span className={styles.partyLabel}>Buyer</span>
          <span className={styles.partyVal}>{buyerName}</span>
        </div>
        <div>
          <span className={styles.partyLabel}>Seller</span>
          <span className={styles.partyVal}>{sellerName}</span>
        </div>
      </div>

      <div className={styles.footer}>
        <span className={styles.dueDate}>📅 {new Date(dueDate).toLocaleDateString()}</span>
        {officerName && <span className={styles.officer}>👤 {officerName.split(' ')[0]}</span>}
      </div>
    </div>
  );
}
