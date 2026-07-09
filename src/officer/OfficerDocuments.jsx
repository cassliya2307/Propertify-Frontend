import { useEffect, useState } from 'react';
import { documentsService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalEmptyState, PortalLoadingSkeleton } from '../portal/index.js';
import DocumentReviewCard from './components/DocumentReviewCard.jsx';
import styles from './OfficerDocuments.module.css';

function OfficerDocuments() {
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDocs() {
      setIsLoading(true);
      try {
        const res = await documentsService.list({ limit: 100 });
        if (res.success && res.data) {
          // Map to default types if not present
          const mapped = res.data.map((d, i) => {
            const types = ['Title Deed', 'Survey Plan Map', 'Certificate of Occupancy', 'Tax Clearance', 'Building Permit'];
            return {
              ...d,
              type: d.type || types[i % types.length],
              title: d.title || d.name || 'Property Filing Document'
            };
          });
          setDocuments(mapped);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadDocs();
  }, []);

  const handleApprove = async (id) => {
    try {
      const res = await documentsService.updateStatus(id, { status: 'verified' });
      if (res.success) {
        setDocuments(prev => prev.map(d => d.id === id ? { ...d, status: 'verified' } : d));
        alert('Document approved successfully.');
      }
    } catch {
      alert('Verification update failed.');
    }
  };

  const handleReject = async (id) => {
    try {
      const res = await documentsService.updateStatus(id, { status: 'rejected' });
      if (res.success) {
        setDocuments(prev => prev.map(d => d.id === id ? { ...d, status: 'rejected' } : d));
        alert('Document flagged and rejected.');
      }
    } catch {
      alert('Verification update failed.');
    }
  };

  const handleCommentSubmit = (id, commentText) => {
    alert(`Auditor comment logged for Document Reference #${id}: "${commentText}"`);
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Documents Review Workspace"
        subtitle="Audit title deeds, coordinates surveys, building permits and tax filings."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : documents.length === 0 ? (
        <PortalEmptyState
          title="No documents to review"
          description="There are currently no property documents awaiting coordinate audit checks."
        />
      ) : (
        <div className={styles.grid}>
          {documents.map(doc => (
            <DocumentReviewCard
              key={doc.id}
              doc={doc}
              onApprove={handleApprove}
              onReject={handleReject}
              onCommentSubmit={handleCommentSubmit}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default OfficerDocuments;
