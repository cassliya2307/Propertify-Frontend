import { useState } from 'react';
import styles from './InspectionChecklist.module.css';

export default function InspectionChecklist({ onSaveDraft, onSubmit }) {
  const [items, setItems] = useState([
    { id: '1', label: 'Verify physical coordinate pegs are set', checked: false },
    { id: '2', label: 'Check structural layout conforms to plans', checked: false },
    { id: '3', label: 'Boundary check match survey plans', checked: false },
    { id: '4', label: 'Validate no dispute banners are posted on site', checked: false }
  ]);
  const [notes, setNotes] = useState('');
  const [photos, setPhotos] = useState([]);

  const handleToggle = (id) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  const handleUploadPhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhotos(prev => [...prev, file.name]);
    alert(`Uploaded inspection photo: ${file.name}`);
  };

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Inspection Checklist</h3>
      
      <div className={styles.checklist}>
        {items.map(item => (
          <label key={item.id} className={styles.checkLabel}>
            <input
              type="checkbox"
              checked={item.checked}
              onChange={() => handleToggle(item.id)}
              className={styles.checkbox}
            />
            <span className={item.checked ? styles.checkedText : ''}>{item.label}</span>
          </label>
        ))}
      </div>

      <div className={styles.uploadBox}>
        <label className={styles.sectionLabel}>Inspection Evidence Photos</label>
        <div className={styles.uploadRow}>
          <input
            type="file"
            id="inspection-photo-picker"
            style={{ display: 'none' }}
            onChange={handleUploadPhoto}
          />
          <button
            type="button"
            className={styles.uploadBtn}
            onClick={() => document.getElementById('inspection-photo-picker').click()}
          >
            📸 Upload Inspection Photo
          </button>
          
          <div className={styles.photosList}>
            {photos.map((name, i) => (
              <span key={i} className={styles.photoBadge}>🖼️ {name}</span>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.notesBox}>
        <label htmlFor="inspectionNotes" className={styles.sectionLabel}>Inspection Field Notes</label>
        <textarea
          id="inspectionNotes"
          rows="4"
          placeholder="Enter GPS peg observations or boundary notes..."
          value={notes}
          onChange={e => setNotes(e.target.value)}
          className={styles.textarea}
        />
      </div>

      <div className={styles.actions}>
        <button className={styles.draftBtn} onClick={() => onSaveDraft && onSaveDraft({ items, notes, photos })}>
          Save Draft
        </button>
        <button className={styles.submitBtn} onClick={() => onSubmit && onSubmit({ items, notes, photos })}>
          Submit Inspection Report
        </button>
      </div>
    </div>
  );
}
