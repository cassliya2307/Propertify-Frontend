import PortalHeader from '../portal/PortalHeader.jsx';
import TrustScoreEditor from './components/TrustScoreEditor.jsx';
import styles from './OfficerTrustScore.module.css';

function OfficerTrustScore() {
  const handleApprove = (score) => {
    alert(`Trust Score value of ${score} pts approved and signed into property metadata.`);
  };

  const handleReevaluate = (score) => {
    alert(`Re-evaluation request submitted to Senior Inspectors for score: ${score} pts.`);
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Trust Score Assessment Builder"
        subtitle="Configure scoring sliders, weights, and flags parameters to assess property risk profiles."
      />

      <div className={styles.content}>
        <TrustScoreEditor
          onApprove={handleApprove}
          onRequestReevaluation={handleReevaluate}
        />
      </div>
    </div>
  );
}

export default OfficerTrustScore;
