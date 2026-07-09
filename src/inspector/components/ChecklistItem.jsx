import { useState } from 'react';
import styles from './ChecklistItem.module.css';

export default function ChecklistItem({ item, onChange }) {
  const { id, label = 'Boundary Check', status = 'pending', notes = '' } = item;
  const [currentStatus, setCurrentStatus] = useState(status);
  const [currentNotes, setCurrentNotes] = useState(notes);

  const handleStatusChange = (newStatus) => {
    setCurrentStatus(newStatus);
    onChange && onChange(id, { status: newStatus, notes: currentNotes });
  };

  const handleNotesChange = (newNotes) => {
    setCurrentNotes(newNotes);
    onChange && onChange(id, { status: currentStatus, notes: newNotes });
  };

  return (
    <div className={styles.itemCard}>
      <div className={styles.header}>
        <span className={styles.label}>{label}</span>
        
        {/* Toggle buttons */}
        <div className={styles.btnGroup}>
          <button
            type="button"
            className={`${styles.statusBtn} ${currentStatus === 'pass' ? styles.passActive : ''}`}
            onClick={() => handleStatusChange('pass')}
          >
            Pass
          </button>
          <button
            type="button"
            className={`${styles.statusBtn} ${currentStatus === 'fail' ? styles.failActive : ''}`}
            onClick={() => handleStatusChange('fail')}
          >
            Fail
          </button>
          <button
            type="button"
            className={`${styles.statusBtn} ${currentStatus === 'review' ? styles.reviewActive : ''}`}
            onClick={() => handleStatusChange('review')}
          >
            Review
          </button>
        </div>
      </div>

      <div className={styles.notesWrapper}>
        <input
          type="text"
          placeholder="Add surveyor notes..."
          value={currentNotes}
          onChange={e => handleNotesChange(e.target.value)}
          className={styles.notesInput}
        />
      </div>
    </div>
  );
}
