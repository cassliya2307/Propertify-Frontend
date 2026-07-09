import { useState } from 'react';
import styles from './VerificationChecklist.module.css';

export default function VerificationChecklist({ checklist = [], onChange }) {
  const defaultItems = [
    { id: '1', label: 'Land coordinate peg survey match', checked: true },
    { id: '2', label: 'Boundary match registry map coordinates', checked: false },
    { id: '3', label: 'Title deed certificate verification', checked: true },
    { id: '4', label: 'No dispute notices or active litigations', checked: false },
    { id: '5', label: 'Physical coordinate peg coordinates match GPS', checked: false }
  ];

  const [items, setItems] = useState(checklist.length > 0 ? checklist : defaultItems);

  const handleToggle = (id) => {
    const updated = items.map(item => item.id === id ? { ...item, checked: !item.checked } : item);
    setItems(updated);
    onChange && onChange(updated);
  };

  return (
    <div className={styles.checklist}>
      <h4 className={styles.title}>Auditor Checkpoints Checklist</h4>
      <div className={styles.list}>
        {items.map(item => (
          <label key={item.id} className={styles.item}>
            <input
              type="checkbox"
              checked={item.checked}
              onChange={() => handleToggle(item.id)}
              className={styles.checkbox}
            />
            <span className={`${styles.labelSpan} ${item.checked ? styles.checkedSpan : ''}`}>
              {item.label}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
