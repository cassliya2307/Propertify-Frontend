import { useState } from 'react';
import styles from './DocumentReviewCard.module.css';

export default function DocumentReviewCard({ doc, onApprove, onReject, onAddComment }) {
  const {
    id,
    title = 'Deed of Assignment',
    name = 'deed_of_assignment.pdf',
    type = 'deed',
    status = 'pending',
    version = 'v1.0',
    uploadedAt = '2026-07-01'
  } = doc;

  const [commentText, setCommentText] = useState('');

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment && onAddComment(id, commentText);
    setCommentText('');
  };

  return (
    <div className={styles.card}>
      <div className={styles.metaRow}>
        <div>
          <span className={styles.typeTag}>{type.replace('-', ' ').toUpperCase()}</span>
          <h4 className={styles.title}>{title}</h4>
          <span className={styles.fileName}>{name} • Ref: #{id}</span>
        </div>
        <span className={`${styles.status} ${styles[status.toLowerCase()]}`}>{status}</span>
      </div>

      <div className={styles.previewBox}>
        <div className={styles.pdfIcon}>📄</div>
        <p className={styles.previewText}>Secure Document Preview</p>
        <div className={styles.versionTag}>Version: {version} • Uploaded: {new Date(uploadedAt).toLocaleDateString()}</div>
      </div>

      <form onSubmit={handleCommentSubmit} className={styles.commentForm}>
        <input
          type="text"
          placeholder="Add legal note or comment..."
          value={commentText}
          onChange={e => setCommentText(e.target.value)}
          className={styles.commentInput}
        />
        <button type="submit" className={styles.commentBtn}>Comment</button>
      </form>

      <div className={styles.actions}>
        <button
          className={styles.rejectBtn}
          onClick={() => onReject && onReject(id)}
          disabled={status === 'rejected'}
        >
          Reject
        </button>
        <button
          className={styles.approveBtn}
          onClick={() => onApprove && onApprove(id)}
          disabled={status === 'verified' || status === 'approved'}
        >
          Approve
        </button>
      </div>
    </div>
  );
}
