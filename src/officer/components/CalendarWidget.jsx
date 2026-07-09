import { useState } from 'react';
import styles from './CalendarWidget.module.css';

export default function CalendarWidget({ inspections = [], onReschedule, onAssign }) {
  const [currentDate] = useState(new Date(2026, 6, 1)); // Fixed July 2026 for mock stability

  const daysInMonth = 31;
  const startDayOffset = 3; // July 2026 starts on a Wednesday (3 offset in Sunday=0 index)

  const getInspectionsForDay = (day) => {
    return inspections.filter(ins => {
      const insDate = new Date(ins.dateSubmitted || ins.date || Date.now());
      return insDate.getDate() === day && insDate.getMonth() === 6; // July
    });
  };

  const cells = [];
  for (let i = 0; i < startDayOffset; i++) {
    cells.push({ day: null, inspections: [] });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, inspections: getInspectionsForDay(d) });
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>Inspection Calendar</h3>
        <span className={styles.monthLabel}>July 2026</span>
      </div>

      <div className={styles.weekdays}>
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(w => (
          <span key={w} className={styles.weekday}>{w}</span>
        ))}
      </div>

      <div className={styles.grid}>
        {cells.map((cell, idx) => (
          <div key={idx} className={`${styles.cell} ${!cell.day ? styles.emptyCell : ''}`}>
            {cell.day && (
              <>
                <span className={styles.dayNum}>{cell.day}</span>
                <div className={styles.inspectionsList}>
                  {cell.inspections.map(ins => (
                    <div
                      key={ins.id}
                      className={styles.insBadge}
                      title={`${ins.propertyName} - ${ins.status}`}
                      onClick={() => onReschedule && onReschedule(ins.id)}
                    >
                      {ins.propertyName.split(' ')[0]}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
