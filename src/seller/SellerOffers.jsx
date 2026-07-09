import { useState, useMemo } from 'react';
import PortalHeader from '../portal/PortalHeader.jsx';
import OfferTable from './components/OfferTable.jsx';
import styles from './SellerOffers.module.css';

const INITIAL_OFFERS = [
  { id: 'OFF-01', propertyId: 'PROP-001', propertyName: 'Lekki Gardens Duplex', buyerName: 'Client Buyer 1', buyerTrustScore: 88, amount: 82000000, date: '2026-07-01', status: 'pending' },
  { id: 'OFF-02', propertyId: 'PROP-002', propertyName: 'Banana Island Plot C', buyerName: 'Client Buyer 2', buyerTrustScore: 92, amount: 145000000, date: '2026-06-28', status: 'accepted' },
];

function SellerOffers() {
  const [offers, setOffers] = useState(INITIAL_OFFERS);

  const handleAccept = (id) => {
    setOffers(prev => prev.map(o => o.id === id ? { ...o, status: 'accepted' } : o));
    alert('Offer accepted. Escrow setup instructions have been generated.');
  };

  const handleReject = (id) => {
    setOffers(prev => prev.map(o => o.id === id ? { ...o, status: 'rejected' } : o));
    alert('Offer declined.');
  };

  const handleCounter = (id) => {
    const val = prompt('Enter counter-offer amount (₦):');
    if (!val || isNaN(val)) {
      alert('Invalid valuation input.');
      return;
    }
    setOffers(prev => prev.map(o => o.id === id ? { ...o, status: 'countered', amount: Number(val) } : o));
    alert(`Counter-offer submitted at ₦${Number(val).toLocaleString()}.`);
  };

  // Derived metrics
  const summary = useMemo(() => {
    return {
      total: offers.length,
      pending: offers.filter(o => o.status === 'pending').length,
      accepted: offers.filter(o => o.status === 'accepted').length,
    };
  }, [offers]);

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Buyer Offers"
        subtitle="Manage and respond to purchase offers, negotiate prices, or review buyer profiles."
      />

      <div className={styles.content}>
        {/* Summary Row */}
        <div className={styles.summaryRow}>
          <div className={styles.summaryCard}>
            <span>Received Bids</span>
            <strong>{summary.total}</strong>
          </div>
          <div className={styles.summaryCard}>
            <span>Awaiting Review</span>
            <strong>{summary.pending}</strong>
          </div>
          <div className={styles.summaryCard}>
            <span>Accepted Offers</span>
            <strong>{summary.accepted}</strong>
          </div>
        </div>

        {/* Offers list table */}
        <OfferTable
          offers={offers}
          onAccept={handleAccept}
          onReject={handleReject}
          onCounter={handleCounter}
        />
      </div>
    </div>
  );
}

export default SellerOffers;
