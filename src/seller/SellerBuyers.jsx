import { useEffect, useState } from 'react';
import { usersService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import styles from './SellerBuyers.module.css';

function SellerBuyers() {
  const [buyers, setBuyers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadBuyers() {
      setIsLoading(true);
      try {
        const res = await usersService.getUsers({ role: 'buyer', limit: 10 });
        if (res.success) setBuyers(res.data?.content || res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadBuyers();
  }, []);

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Buyers Directory"
        subtitle="View and coordinate with prospective property buyers."
      />

      {isLoading ? (
        <div className={styles.loader}>
          <div className={styles.spinner} />
          <p>Loading buyers...</p>
        </div>
      ) : buyers.length === 0 ? (
        <div className={styles.empty}>No buyers cataloged.</div>
      ) : (
        <div className={styles.grid}>
          {buyers.map(b => (
            <div key={b.id} className={styles.card}>
              <div className={styles.avatar}>{b.name[0]}</div>
              <div className={styles.meta}>
                <strong className={styles.name}>{b.name}</strong>
                <span className={styles.sub}>ID: {b.id} • {b.email}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SellerBuyers;
