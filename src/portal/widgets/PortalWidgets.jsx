import { useState } from 'react';
import AnimatedCounter from '../../components/ui/AnimatedCounter.jsx';
import styles from './PortalWidgets.module.css';

// 1. StatCard
export function StatCard({ title, value, icon, trend, trendColor = 'green' }) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statInfo}>
        <span className={styles.statLabel}>{title}</span>
        <strong className={styles.statVal}>
          <AnimatedCounter value={value} />
        </strong>
        {trend && (
          <span className={`${styles.statTrend} ${styles[`trend_${trendColor}`]}`}>
            {trend}
          </span>
        )}
      </div>
      {icon && <div className={styles.statIcon}>{icon}</div>}
    </div>
  );
}

// 2. ActivityTimeline
export function ActivityTimeline({ items = [] }) {
  return (
    <div className={styles.timeline}>
      {items.map((item, idx) => (
        <div key={idx} className={styles.timelineItem}>
          <div className={styles.timelineDot} />
          <div className={styles.timelineContent}>
            <div className={styles.timelineHeader}>
              <strong className={styles.timelineTitle}>{item.title}</strong>
              <span className={styles.timelineTime}>{item.time}</span>
            </div>
            <p className={styles.timelineDesc}>{item.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

// 3. TaskList
export function TaskList({ tasks = [], onToggle }) {
  return (
    <div className={styles.taskList}>
      {tasks.map((task) => (
        <label key={task.id} className={styles.taskItem}>
          <input
            type="checkbox"
            checked={task.completed}
            onChange={() => onToggle && onToggle(task.id)}
            className={styles.taskCheckbox}
          />
          <div className={styles.taskMeta}>
            <span className={`${styles.taskText} ${task.completed ? styles.taskCompleted : ''}`}>
              {task.text}
            </span>
            {task.deadline && <small className={styles.taskDeadline}>Due: {task.deadline}</small>}
          </div>
        </label>
      ))}
    </div>
  );
}

// 4. CalendarWidget
export function CalendarWidget({ events = [] }) {
  return (
    <div className={styles.calendarWidget}>
      <div className={styles.calHeader}>
        <strong>Inspection & Review Schedule</strong>
      </div>
      <div className={styles.calList}>
        {events.map((e, idx) => (
          <div key={idx} className={styles.calEvent}>
            <div className={styles.calBadgeDate}>
              <span className={styles.calDay}>{e.day || '12'}</span>
              <span className={styles.calMonth}>{e.month || 'JUL'}</span>
            </div>
            <div className={styles.calMeta}>
              <strong className={styles.calTitle}>{e.title}</strong>
              <span className={styles.calSub}>{e.time} • {e.location}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 5. NotificationWidget
export function NotificationWidget({ alerts = [] }) {
  return (
    <div className={styles.notificationWidget}>
      {alerts.map((alert, idx) => (
        <div key={idx} className={`${styles.alertItem} ${styles[`alert_${alert.type || 'info'}`]}`}>
          <div className={styles.alertContent}>
            <strong>{alert.title}</strong>
            <p>{alert.message}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

// 6. PerformanceCard
export function PerformanceCard({ score, label, subtext }) {
  return (
    <div className={styles.performanceCard}>
      <div className={styles.radialContainer}>
        <svg viewBox="0 0 100 100" className={styles.radialSvg}>
          <circle cx="50" cy="50" r="40" className={styles.radialBg} />
          <circle
            cx="50"
            cy="50"
            r="40"
            className={styles.radialFill}
            strokeDasharray="251.2"
            strokeDashoffset={251.2 - (251.2 * score) / 100}
          />
          <text x="50" y="55" textAnchor="middle" className={styles.radialText}>
            {score}%
          </text>
        </svg>
      </div>
      <div className={styles.performanceMeta}>
        <strong>{label}</strong>
        <p>{subtext}</p>
      </div>
    </div>
  );
}

// 7. QuickActions
export function QuickActions({ actions = [] }) {
  return (
    <div className={styles.quickActionsGrid}>
      {actions.map((act, idx) => (
        <button key={idx} className={styles.actionBtn} onClick={act.onClick}>
          {act.icon && <span className={styles.actionIcon}>{act.icon}</span>}
          <span className={styles.actionLabel}>{act.label}</span>
        </button>
      ))}
    </div>
  );
}

// 8. MapCard
export function MapCard({ address, coords, status }) {
  return (
    <div className={styles.mapCard}>
      <div className={styles.mapHeader}>
        <strong>Coordinates Validation Map</strong>
        <span className={styles.mapStatus}>{status || 'GPS Locks Active'}</span>
      </div>
      <div className={styles.mapBody}>
        <div className={styles.radarContainer}>
          <div className={styles.radarRing} />
          <div className={styles.radarPoint} />
        </div>
        <div className={styles.mapMeta}>
          <strong>{address || 'Coordinates Locked'}</strong>
          <span className={styles.coords}>{coords || '6.4281° N, 3.4219° E'}</span>
        </div>
      </div>
    </div>
  );
}

// 9. ChartCard
export function ChartCard({ title, data = [], labels = [], type = 'bar' }) {
  const maxVal = Math.max(...data, 1);
  return (
    <div className={styles.chartCard}>
      <h4 className={styles.chartTitle}>{title}</h4>
      <div className={styles.chartContainer}>
        {data.map((val, idx) => {
          const heightPct = (val / maxVal) * 80;
          return (
            <div key={idx} className={styles.chartColumn}>
              <div className={styles.chartBarWrapper}>
                <div
                  className={styles.chartBar}
                  style={{ height: `${heightPct}%` }}
                  title={`${labels[idx]}: ${val}`}
                />
              </div>
              <span className={styles.chartLabel}>{labels[idx]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 10. RecentActivity
export function RecentActivity({ logs = [] }) {
  return (
    <div className={styles.recentActivity}>
      {logs.map((log, idx) => (
        <div key={idx} className={styles.logRow}>
          <div className={styles.logMeta}>
            <strong>{log.action}</strong>
            <span>{log.meta}</span>
          </div>
          <span className={styles.logTime}>{log.time}</span>
        </div>
      ))}
    </div>
  );
}

// 11. ProgressTracker
export function ProgressTracker({ steps = [], currentStep }) {
  return (
    <div className={styles.progressTracker}>
      {steps.map((step, idx) => {
        const isCompleted = idx < currentStep;
        const isActive = idx === currentStep;
        return (
          <div key={idx} className={styles.stepNode}>
            <div
              className={`${styles.stepDot} ${isCompleted ? styles.stepCompleted : ''} ${
                isActive ? styles.stepActive : ''
              }`}
            >
              {isCompleted ? '✓' : idx + 1}
            </div>
            <span className={styles.stepLabel}>{step}</span>
          </div>
        );
      })}
    </div>
  );
}

// 12. MessagePanel
export function MessagePanel({ threads = [], onSend }) {
  const [msgInput, setMsgInput] = useState('');
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!msgInput.trim()) return;
    onSend && onSend(msgInput);
    setMsgInput('');
  };

  return (
    <div className={styles.messagePanel}>
      <div className={styles.threadsList}>
        {threads.slice(0, 3).map((t, idx) => (
          <div key={idx} className={styles.threadItem}>
            <strong>{t.sender}</strong>
            <p>{t.text}</p>
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit} className={styles.messageForm}>
        <input
          type="text"
          placeholder="Type message..."
          value={msgInput}
          onChange={(e) => setMsgInput(e.target.value)}
          className={styles.messageInput}
        />
        <button type="submit" className={styles.messageSend}>
          Send
        </button>
      </form>
    </div>
  );
}

// 13. DocumentSummary
export function DocumentSummary({ documents = [] }) {
  return (
    <div className={styles.docSummary}>
      {documents.map((d, idx) => (
        <div key={idx} className={styles.docItem}>
          <div className={styles.docIcon}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </div>
          <div className={styles.docMeta}>
            <strong>{d.name}</strong>
            <span>{d.status.toUpperCase()} • {d.format}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// 14. RiskIndicator
export function RiskIndicator({ score }) {
  const level = score >= 80 ? 'LOW RISK' : score >= 50 ? 'MEDIUM RISK' : 'HIGH RISK';
  const colorClass = score >= 80 ? styles.riskLow : score >= 50 ? styles.riskMed : styles.riskHigh;

  return (
    <div className={styles.riskCard}>
      <div className={styles.riskHeader}>
        <strong>Platform Credibility Index</strong>
        <span className={`${styles.riskLevel} ${colorClass}`}>{level}</span>
      </div>
      <div className={styles.riskBarContainer}>
        <div className={`${styles.riskBarFill} ${colorClass}`} style={{ width: `${score}%` }} />
      </div>
      <p className={styles.riskSub}>Overall Trust Score: {score}/100 based on legal and boundary verifications.</p>
    </div>
  );
}

// 15. WorkflowCard
export function WorkflowCard({ title, description, stepName, onNext }) {
  return (
    <div className={styles.workflowCard}>
      <strong>{title}</strong>
      <p>{description}</p>
      <div className={styles.workflowActionRow}>
        <span className={styles.workflowStepLabel}>Status: {stepName}</span>
        {onNext && (
          <button className={styles.workflowBtn} onClick={onNext}>
            Proceed Next Step
          </button>
        )}
      </div>
    </div>
  );
}
