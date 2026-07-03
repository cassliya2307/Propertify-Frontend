import styles from './TestimonialCard.module.css';

function getInitials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function TestimonialCard({ quote, name, role }) {
  return (
    <div className={styles.testimonialCard}>
      <div className={styles.testimonialCardStars} aria-label="5 out of 5 stars">
        {'★★★★★'.split('').map((star, i) => (
          <span key={i}>{star}</span>
        ))}
      </div>

      <p className={styles.testimonialCardQuote}>&ldquo;{quote}&rdquo;</p>

      <div className={styles.testimonialCardAuthor}>
        <span className={styles.testimonialCardAvatar} aria-hidden="true">
          {getInitials(name)}
        </span>
        <span>
          <span className={styles.testimonialCardName}>{name}</span>
          <span className={styles.testimonialCardRole}>{role}</span>
        </span>
      </div>
    </div>
  );
}

export default TestimonialCard;