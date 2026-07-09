import styles from './ActivityTimeline.module.css';

export default function ActivityTimeline({ activities = [] }) {
  const getIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'view': return '👁';
      case 'save': return '❤';
      case 'verify': return '✓';
      case 'upload': return '⇪';
      case 'payment': return '₦';
      case 'report': return '⇩';
      default: return '●';
    }
  };

  return (
    <div className={styles.card}>
      <h3 className={styles.title}>Your Recent Activity</h3>
      <p className={styles.subtitle}>Audit history of platform operations</p>
      
      <div className={styles.timeline}>
        {activities.length === 0 ? (
          <p className={styles.empty}>No recent activity logged.</p>
        ) : (
          activities.map((act, idx) => (
            <div key={idx} className={styles.item}>
              <div className={styles.iconWrapper}>
                <span className={styles.icon}>{getIcon(act.type)}</span>
                {idx < activities.length - 1 && <div className={styles.line} />}
              </div>
              <div className={styles.content}>
                <div className={styles.meta}>
                  <strong className={styles.actTitle}>{act.title}</strong>
                  <span className={styles.time}>{act.time}</span>
                </div>
                <p className={styles.desc}>{act.description}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
