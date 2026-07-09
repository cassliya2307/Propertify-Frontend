import styles from './ActivityTimeline.module.css';

const MOCK_ACTIVITIES = [
  { id: '1', time: 'Today 14:02', title: 'Coordinates Approved', desc: 'Lekki Plot 14 GPS peg boundaries approved.' },
  { id: '2', time: 'Yesterday 10:45', title: 'Document Flagged', desc: 'Flawed survey signature matches flagged on C of O.' },
  { id: '3', time: 'Yesterday 09:15', title: 'Inspection Appointed', desc: 'Officer assigned to Case Reference VER-104.' }
];

export default function ActivityTimeline({ activities = MOCK_ACTIVITIES }) {
  return (
    <div className={styles.container}>
      <h4 className={styles.title}>Recent Audits Activity Log</h4>
      
      <div className={styles.list}>
        {activities.map((act, index) => (
          <div key={act.id} className={styles.item}>
            <div className={styles.marker}>
              <div className={styles.dot} />
              {index < activities.length - 1 && <div className={styles.line} />}
            </div>
            
            <div className={styles.content}>
              <span className={styles.time}>{act.time}</span>
              <strong className={styles.itemTitle}>{act.title}</strong>
              <p className={styles.desc}>{act.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
