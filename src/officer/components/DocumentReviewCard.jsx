import { useState } from 'react';
import styles from './DocumentReviewCard.module.css';

export default function DocumentReviewCard({ doc, onApprove, onReject, onCommentSubmit }) {
  const { id, title = 'Survey Plan Map', name = 'survey_land_plot.pdf', status = 'pending', type = 'Survey Map' } = doc;
  const [comment, setComment] = useState('');

  const handleComment = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    onCommentSubmit && onCommentSubmit(id, comment);
    setComment('');
  };

  return (
    <div className={styles.card}>
      <div className={styles.metaRow}>
        <div>
          <span className={styles.typeTag}>{type}</span>
          <h4 className={styles.docTitle}>{title}</h4>
          <span className={styles.fileName}>{name} • ID: #{id}</span>
        </div>
        <span className={`${styles.statusBadge} ${styles[`status_${status.toLowerCase()}`]}`}>
          {status}
        </span>
      </div>

      <div className={styles.previewBox}>
        <div className={styles.pdfIcon}>📄</div>
        <p className={styles.previewText}>Secure PDF Viewer Sandbox</p>
        <button className={styles.downloadBtn} onClick={() => alert(`Downloading document reference: #${id}`)}>
          Download File
        </button>
      </div>

      <form onSubmit={handleComment} className={styles.commentForm}>
        <input
          type="text"
          placeholder="Add auditor review comments..."
          value={comment}
          onChange={e => setComment(e.target.value)}
          className={styles.commentInput}
        />
        <button type="submit" className={styles.commentBtn}>
          Comment
        </button>
      </form>

      <div className={styles.actionsRow}>
        <button
          className={styles.rejectBtn}
          onClick={() => onReject && onReject(id)}
          disabled={status === 'rejected'}
        >
          Reject File
        </button>
        <button
          className={styles.approveBtn}
          onClick={() => onApprove && onApprove(id)}
          disabled={status === 'verified' || status === 'approved'}
        >
          Approve File
        </button>
      </div>
    </div>
  );
}
