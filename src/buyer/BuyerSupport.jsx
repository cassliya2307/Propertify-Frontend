import PortalHeader from '../portal/PortalHeader.jsx';
import styles from './BuyerSupport.module.css';

function BuyerSupport() {
  const handleSubmitTicket = (e) => {
    e.preventDefault();
    alert('Ticket submitted successfully. Our support desk will reach out shortly.');
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Help & Support Desk"
        subtitle="Submit technical support tickets or search our knowledge base guides."
      />

      <div className={styles.grid}>
        {/* Submit Ticket */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Submit a Ticket</h3>
          <form onSubmit={handleSubmitTicket} className={styles.form}>
            <div className={styles.field}>
              <label>Subject</label>
              <input type="text" placeholder="e.g. Escrow deposit clearance delay" required />
            </div>
            <div className={styles.field}>
              <label>Issue Description</label>
              <textarea placeholder="Describe your issue in detail..." rows="4" required />
            </div>
            <button type="submit" className={styles.submitBtn}>
              Submit Ticket
            </button>
          </form>
        </div>

        {/* FAQs */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Frequently Asked Questions</h3>
          <div className={styles.faqList}>
            <div className={styles.faqItem}>
              <strong>How long does escrow validation take?</strong>
              <p>Escrow release target dates are determined by verified completion of title deed checking, usually taking 5 to 7 business days.</p>
            </div>
            <div className={styles.faqItem}>
              <strong>How are trust scores evaluated?</strong>
              <p>Trust scores analyze property credibility based on legal filings correctness, land peg matches, tax histories, and ownership dispute audits.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BuyerSupport;
