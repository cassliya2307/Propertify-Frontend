import React, { useState, useEffect, useRef } from 'react';
import styles from './HeroPropertyCarousel.module.css';
import { propertiesService } from '../../services/index.js';
import { mockDb } from '../../services/mockDb.js';
import { useNavigate } from 'react-router-dom';

function HeroPropertyCarousel() {
  const [properties, setProperties] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchProperties() {
      try {
        const res = await propertiesService.list({ featured: true, limit: 5 });
        if (res.success && res.data && res.data.length > 0) {
          setProperties(res.data);
        } else {
          // Graceful fallback to mock data
          const fallback = mockDb.properties.find().slice(0, 5);
          setProperties(fallback);
        }
      } catch (err) {
        console.error('Failed to fetch featured properties:', err);
        const fallback = mockDb.properties.find().slice(0, 5);
        setProperties(fallback);
      }
    }
    fetchProperties();
  }, []);

  useEffect(() => {
    if (isPaused || properties.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % properties.length);
    }, 5500); // 5.5 seconds
    return () => clearInterval(interval);
  }, [isPaused, properties.length]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % properties.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + properties.length) % properties.length);
  };

  const handleTouchStart = (e) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (touchStart - touchEnd > 50) {
      handleNext(); // Swipe left
    }
    if (touchStart - touchEnd < -50) {
      handlePrev(); // Swipe right
    }
  };

  if (properties.length === 0) return null;

  return (
    <div 
      className={styles.carouselContainer}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div 
        className={styles.slidesWrapper}
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {properties.map((property, index) => (
          <div key={property.id || index} className={styles.slide}>
            <div className={styles.imageOverlay} />
            <img 
              src={property.images?.[0] || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=2075'} 
              alt={property.title || property.name}
              className={styles.slideImage}
            />
            
            <div className={styles.slideContent}>
              <div className={styles.badges}>
                {property.verificationStatus === 'verified' && (
                  <span className={styles.badgeVerified}>✓ Verified Asset</span>
                )}
                {property.trustScore && (
                  <span className={styles.badgeTrustScore}>Trust Score: {property.trustScore}/100</span>
                )}
              </div>
              
              <h2 className={styles.propertyTitle}>{property.title || property.name || 'Premium Property'}</h2>
              <p className={styles.propertyLocation}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                {property.location || (property.streetAddress || property.address) || 'Exclusive Location'}
              </p>
              
              <div className={styles.priceWrap}>
                <span className={styles.price}>₦{Number((property.estimatedValue ?? property.price ?? 0) || 0).toLocaleString()}</span>
              </div>
              
              <button 
                className={styles.viewBtn}
                onClick={() => navigate(`/buyer/browse?id=${property.id}`)}
              >
                View Property
              </button>
            </div>
          </div>
        ))}
      </div>

      {properties.length > 1 && (
        <>
          <button className={`${styles.navBtn} ${styles.prevBtn}`} onClick={handlePrev}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          
          <button className={`${styles.navBtn} ${styles.nextBtn}`} onClick={handleNext}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>

          <div className={styles.pagination}>
            {properties.map((_, index) => (
              <button
                key={index}
                className={`${styles.dot} ${currentIndex === index ? styles.activeDot : ''}`}
                onClick={() => setCurrentIndex(index)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default HeroPropertyCarousel;
