import CaseCard from './CaseCard.jsx';
import styles from './KanbanBoard.module.css';

const COLUMNS = [
  { id: 'pending', label: 'New Files' },
  { id: 'assigned', label: 'Assigned Cases' },
  { id: 'in-progress', label: 'Coordinate Inspection' },
  { id: 'in-review', label: 'Legal Review' },
  { id: 'approved', label: 'Registry Review' },
  { id: 'completed', label: 'Completed Audits' }
];

export default function KanbanBoard({ cases = [], onCaseClick }) {
  const getCasesForCol = (colId) => {
    return cases.filter(c => {
      const s = c.status?.toLowerCase();
      if (colId === 'completed') {
        return s === 'completed' || s === 'verified';
      }
      return s === colId;
    });
  };

  return (
    <div className={styles.board}>
      {COLUMNS.map(col => {
        const colCases = getCasesForCol(col.id);
        return (
          <div key={col.id} className={styles.column}>
            <div className={styles.columnHeader}>
              <h4 className={styles.columnTitle}>{col.label}</h4>
              <span className={styles.countBadge}>{colCases.length}</span>
            </div>
            
            <div className={styles.columnBody}>
              {colCases.length === 0 ? (
                <div className={styles.emptyColumn}>No filings in queue</div>
              ) : (
                <div className={styles.cardsList}>
                  {colCases.map(c => (
                    <CaseCard key={c.id} caseItem={c} onClick={onCaseClick} />
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
