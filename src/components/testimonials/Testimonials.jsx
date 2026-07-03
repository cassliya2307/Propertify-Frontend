import TestimonialCard from './TestimonialCard.jsx';
import { testimonials } from '../../data/testimonials.js';
import styles from './Testimonials.module.css';

function Testimonials() {
  return (
    <section className={styles.testimonials}>
      <div className="container">
        <div className={styles.testimonialsHeader}>
          <h2 className={styles.testimonialsTitle}>Trusted by Thousands</h2>

          <div className={styles.testimonialsNav}>
            <button type="button" className={styles.testimonialsNavBtn} aria-label="Previous">
              ←
            </button>
            <button type="button" className={styles.testimonialsNavBtn} aria-label="Next">
              →
            </button>
          </div>
        </div>

        <div className={styles.testimonialsGrid}>
          {testimonials.map((t) => (
            <TestimonialCard
              key={t.name}
              quote={t.quote}
              name={t.name}
              role={t.role}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;