import { useState } from 'react';
import styles from './PhotoUploader.module.css';

const PHOTO_CATEGORIES = [
  'Front View',
  'Back View',
  'Street View',
  'Boundary Shape',
  'Utility Hookups',
  'Interior Rooms'
];

export default function PhotoUploader({ onUploadComplete }) {
  const [selectedCategory, setSelectedCategory] = useState('Front View');
  const [uploads, setUploads] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    setProgress(10);
    
    // Simulate progression
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          const newDoc = {
            id: `IMG-${100 + Math.floor(Math.random() * 900)}`,
            category: selectedCategory,
            name: file.name
          };
          setUploads(prevUploads => [newDoc, ...prevUploads]);
          setIsUploading(false);
          onUploadComplete && onUploadComplete(newDoc);
          return 0;
        }
        return prev + 30;
      });
    }, 300);
  };

  const handleDelete = (id) => {
    setUploads(prev => prev.filter(u => u.id !== id));
  };

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Inspection Photo Capture</h3>
      
      <div className={styles.toolbar}>
        <div className={styles.selectWrapper}>
          <label className={styles.label}>Select Photo Category</label>
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className={styles.select}
          >
            {PHOTO_CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className={styles.uploadRow}>
          <input
            type="file"
            id="inspector-evidence-picker"
            style={{ display: 'none' }}
            onChange={handleFile}
            disabled={isUploading}
          />
          <button
            type="button"
            className={styles.uploadBtn}
            onClick={() => document.getElementById('inspector-evidence-picker').click()}
            disabled={isUploading}
          >
            {isUploading ? 'Compressing & Syncing...' : '📷 Capture Site Photo'}
          </button>
        </div>
      </div>

      {isUploading && (
        <div className={styles.progressContainer}>
          <div className={styles.progressBar} style={{ width: `${progress}%` }} />
          <span className={styles.progressLabel}>Uploading: {progress}%</span>
        </div>
      )}

      {/* Grid of uploaded images previews */}
      {uploads.length > 0 && (
        <div className={styles.grid}>
          {uploads.map(u => (
            <div key={u.id} className={styles.previewCard}>
              <div className={styles.previewVisual}>🖼️</div>
              <div className={styles.previewMeta}>
                <strong>{u.name}</strong>
                <span>Category: {u.category}</span>
              </div>
              <button className={styles.deleteBtn} onClick={() => handleDelete(u.id)}>
                &times;
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
