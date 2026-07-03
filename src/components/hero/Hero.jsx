import TrustScoreCard from './TrustScoreCard.jsx';
import styles from './Hero.module.css';
import heroImage from '../../assets/images/hero-house.jpg';

const trustPoints = [
  'Verified Transactions',
  'Insurance Protection',
  'Independent Risk Assessment',
];

function Hero() {
  return (
    <section className={styles.hero}>
      <div className={`container ${styles.heroInner}`}>
        <div className={styles.heroContent}>
          <span className={styles.heroBadge}>
            <span className={styles.heroBadgeIcon} aria-hidden="true">✓</span>
            Trusted Property Verification &amp; Insurance
          </span>

          <h1 className={styles.heroTitle}>
            Protect Every Property Purchase Before You Commit.
          </h1>

          <p className={styles.heroSubtitle}>
            Verify ownership, validate documents, assess risk, and secure
            insurance protection through a single trusted platform.
          </p>

          <div className={styles.heroActions}>
            <button type="button" className="btn btn-primary">
              Start Verification
              <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="btn btn-secondary">
              Learn More
            </button>
          </div>

          <ul className={styles.heroTrustPoints}>
            {trustPoints.map((point) => (
              <li key={point} className={styles.heroTrustPoint}>
                <span className={styles.heroTrustCheck} aria-hidden="true">✓</span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.heroVisual}>
          <div className={styles.heroImageWrap}>
            <img
              className={styles.heroImage}
              src={heroImage}
              alt="Luxury property exterior with premium architecture"
            />
          </div>
          <div className={styles.heroCardWrap}>
            <TrustScoreCard />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
