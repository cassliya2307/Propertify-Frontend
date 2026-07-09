import { useState, useRef, useEffect } from 'react';
import StatusBadge from './StatusBadge.jsx';
import styles from './PaymentRow.module.css';

const TYPE_LABELS = {
  'verification-fee': 'Verification Fee',
  'trust-score-fee': 'Trust Score Fee',
  'property-purchase': 'Property Purchase',
  'escrow-deposit': 'Escrow Deposit',
  'insurance-premium': 'Insurance Premium',
  'inspection-fee': 'Inspection Fee',
  'legal-review-fee': 'Legal Review Fee',
  'registry-fee': 'Registry Fee',
};

function getPaymentTypeClass(type) {
  switch (type) {
    case 'property-purchase':
    case 'escrow-deposit':
      return `${styles.typeTag} ${styles.typePurchase}`;
    case 'verification-fee':
    case 'inspection-fee':
    case 'legal-review-fee':
    case 'registry-fee':
      return `${styles.typeTag} ${styles.typeFee}`;
    case 'insurance-premium':
      return `${styles.typeTag} ${styles.typeInsurance}`;
    default:
      return `${styles.typeTag} ${styles.typeNeutral}`;
  }
}

function PaymentRow({
  payment,
  onView,
  onRefund,
  onUpdateStatus
}) {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAction = (callback) => {
    callback(payment);
    setShowDropdown(false);
  };

  const isRefundable = payment.status === 'completed' || payment.status === 'successful';

  return (
    <tr className={styles.row}>
      {/* Transaction ID */}
      <td className={styles.idCell}>
        <button className={styles.idBtn} onClick={() => onView(payment)}>
          {payment.id}
        </button>
      </td>

      {/* Property */}
      <td className={styles.propertyCell}>
        <span className={styles.propName}>{payment.propertyName}</span>
        <span className={styles.propId}>#{payment.propertyId}</span>
      </td>

      {/* Buyer */}
      <td className={styles.userCell}>
        <span className={styles.userName}>{payment.buyerName}</span>
        <span className={styles.userId}>ID: {payment.userId || 'USR-BUY'}</span>
      </td>

      {/* Seller */}
      <td className={styles.userCell}>
        <span className={styles.userName}>{payment.sellerName}</span>
      </td>

      {/* Payment Type */}
      <td>
        <span className={getPaymentTypeClass(payment.type)}>
          {TYPE_LABELS[payment.type] || payment.type}
        </span>
      </td>

      {/* Amount */}
      <td className={styles.amountCell}>
        ₦{Number(payment.amount).toLocaleString()}
      </td>

      {/* Method */}
      <td className={styles.methodCell}>
        {payment.paymentMethod || 'Bank Transfer'}
      </td>

      {/* Status */}
      <td>
        <StatusBadge status={payment.status} />
      </td>

      {/* Date */}
      <td className={styles.dateCell}>
        {new Date(payment.date).toLocaleDateString('en-GB', {
          day: '2-digit', month: 'short', year: 'numeric'
        })}
      </td>

      {/* Actions */}
      <td className={styles.actionsCell}>
        <div className={styles.dropdownWrapper} ref={dropdownRef}>
          <button
            className={`${styles.actionBtn} ${showDropdown ? styles.actionActive : ''}`}
            onClick={() => setShowDropdown(prev => !prev)}
            title="Transaction actions"
            aria-haspopup="true"
            aria-expanded={showDropdown}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="1"/>
              <circle cx="12" cy="5" r="1"/>
              <circle cx="12" cy="19" r="1"/>
            </svg>
          </button>

          {showDropdown && (
            <div className={styles.dropdownMenu} role="menu">
              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onView)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
                View Timeline
              </button>

              {isRefundable && (
                <>
                  <div className={styles.divider} />
                  <button className={`${styles.dropdownItem} ${styles.danger}`} role="menuitem" onClick={() => handleAction(onRefund)}>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M2.5 2v6h6M21.5 22v-6h-6M22 11.5A10 10 0 0 0 3.2 7.2M2 12.5A10 10 0 0 0 20.8 16.8"/>
                    </svg>
                    Process Refund
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </td>
    </tr>
  );
}

export default PaymentRow;
