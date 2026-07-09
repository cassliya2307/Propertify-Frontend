import styles from './ActivityTimeline.module.css';

const DEFAULT_ITEMS = [
  { id: '1', time: '14:32', title: 'GPS Coordinates Verified', desc: 'Arrived at Plot 14, Admiralty Way and checked pegs.' },
  { id: '2', time: '11:15', title: 'Photos Uploaded', desc: 'Uploaded 4 environment photos for Lekki Gardens.' },
  { id: '3', time: 'Yesterday', title: 'Draft Saved', desc: 'Saved draft checklist for Lekki Block C.' }
];

export default function ActivityTimeline({ activities = DEFAULT_ITEMS }) {
  return (
    <div className={styles.container}>
      <h4 className={styles.title}>Recent Inspector Activity</h4>
      <div className={styles.timeline}>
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
