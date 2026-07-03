import ProtectionCard from './ProtectionCard.jsx';
import { protections } from '../../data/protections.js';
import styles from './ProtectionGrid.module.css';

function ProtectionGrid() {
  return (
    <div className={styles.protectionGrid}>
      <h2 className={styles.protectionGridTitle}>What We Protect Against</h2>

      <div className={styles.protectionGridCards}>
        {protections.map((item) => (
          <ProtectionCard
            key={item.title}
            icon={item.icon}
            title={item.title}
            description={item.description}
          />
        ))}
      </div>
    </div>
  );
}

export default ProtectionGrid;