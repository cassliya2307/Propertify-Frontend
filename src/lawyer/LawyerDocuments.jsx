import { useEffect, useState } from 'react';
import { documentsService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton, PortalEmptyState } from '../portal/index.js';
import DocumentReviewCard from './components/DocumentReviewCard.jsx';
import styles from './LawyerDocuments.module.css';

function LawyerDocuments() {
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDocuments() {
      setIsLoading(true);
      try {
        const res = await documentsService.list({ limit: 100 });
        if (res.success && res.data) {
          // Fallback fields for lawyer categories
          const types = [
            'Certificate of Occupancy',
            'Survey Plan',
            'Deed of Assignment',
            'Power of Attorney',
            'Purchase Agreement',
            'Tax Clearance',
            'Building Approval'
          ];
          const mapped = res.data.map((item, idx) => ({
            ...item,
            title: item.title || types[idx % types.length],
            type: item.type || types[idx % types.length].toLowerCase().replace(/ /g, '-'),
            version: item.version || 'v1.0'
          }));
          setDocuments(mapped);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadDocuments();
  }, []);

  const handleApprove = async (id) => {
    try {
      const res = await documentsService.updateStatus(id, { status: 'approved' });
      if (res.success) {
        setDocuments(prev =>
          prev.map(d => (d.id === id ? { ...d, status: 'approved' } : d))
        );
        alert('Document marked as Approved.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = async (id) => {
    try {
      const res = await documentsService.updateStatus(id, { status: 'rejected' });
      if (res.success) {
        setDocuments(prev =>
          prev.map(d => (d.id === id ? { ...d, status: 'rejected' } : d))
        );
        alert('Document flagged as Rejected.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = (id, comment) => {
    alert(`Legal comment added for doc #${id}: "${comment}"`);
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Title Documents Vault"
        subtitle="Manage land registration certificates, stamp files checks, and tax clearance approvals."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : documents.length === 0 ? (
        <PortalEmptyState
          title="No documents uploaded"
          description="There are currently no legal documents pending title review."
        />
      ) : (
        <div className={styles.grid}>
          {documents.map(doc => (
            <DocumentReviewCard
              key={doc.id}
              doc={doc}
              onApprove={handleApprove}
              onReject={handleReject}
              onAddComment={handleAddComment}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default LawyerDocuments;
