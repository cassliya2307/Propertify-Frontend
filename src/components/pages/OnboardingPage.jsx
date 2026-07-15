import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { authService } from '../../services/index.js';
import styles from './OnboardingPage.module.css';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSelect = async (selection) => {
    setLoading(true);
    setError('');
    try {
      if (selection === 'BUYER' || selection === 'BOTH') {
        await authService.createBuyerProfile();
      }
      if (selection === 'SELLER' || selection === 'BOTH') {
        await authService.createSellerProfile();
      }
      
      await refreshUser();
      
      if (selection === 'BUYER') {
        navigate('/buyer', { replace: true });
      } else if (selection === 'SELLER') {
        navigate('/seller', { replace: true });
      } else {
        navigate('/buyer', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Failed to create profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.logoGroup}>
          <svg viewBox="0 0 24 24" width="32" height="32" fill="none">
            <path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5l8-3z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
            <path d="M8.5 12l2.5 2.5L15.5 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h1 className={styles.title}>Complete Your Property Profile</h1>
        <p className={styles.subtitle}>Select how you want to use PROPERTIFY</p>
        
        {error && <div className={styles.error}>{error}</div>}
        
        <div className={styles.options}>
          <button onClick={() => handleSelect('BUYER')} disabled={loading} className={styles.optionBtn}>
            <h3>Become a Buyer</h3>
            <p>Search, verify and purchase properties.</p>
          </button>
          
          <button onClick={() => handleSelect('SELLER')} disabled={loading} className={styles.optionBtn}>
            <h3>Become a Seller</h3>
            <p>List, manage and sell your properties.</p>
          </button>
          
          <button onClick={() => handleSelect('BOTH')} disabled={loading} className={`${styles.optionBtn} ${styles.bothBtn}`}>
            <h3>Both</h3>
            <p>I want to buy and sell properties.</p>
          </button>
        </div>
      </div>
    </div>
  );
}
