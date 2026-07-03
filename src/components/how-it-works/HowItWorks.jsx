import StepCard from './StepCard.jsx';
import { steps } from '../../data/steps.js';
import styles from './HowItWorks.module.css';

function HowItWorks() {
  return (
    <section className={styles.howItWorks}>
      <div className="container">
        <h2 className={styles.howItWorksTitle}>How PROPERTIFY Works</h2>

        <div className={styles.howItWorksGrid}>
          {steps.map((step) => (
            <StepCard
              key={step.number}
              number={step.number}
              title={step.title}
              description={step.description}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;