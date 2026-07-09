import { useState } from 'react';
import { propertiesService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import styles from './SellerAddProperty.module.css';

function SellerAddProperty() {
  const [title, setTitle] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Lagos');
  const [address, setAddress] = useState('');
  const [price, setPrice] = useState('');
  const [size, setSize] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !city || !price) {
      alert('Please fill out all required fields.');
      return;
    }
    const numPrice = Number(price);
    if (isNaN(numPrice) || numPrice <= 0) {
      alert('Please input a valid positive price.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await propertiesService.create({
        title,
        city,
        state,
        address,
        price: numPrice,
        size: size ? Number(size) : 100,
        status: 'pending',
        ownerName: 'Seller Member',
        ownerId: 'USR-SELLER-001',
        trustScore: 80
      });
      if (res.success) {
        alert('Property listing registered successfully under review.');
        window.location.href = '/seller/properties';
      }
    } catch (err) {
      alert('Failed to register property listing.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Register New Property"
        subtitle="Fill details below to list your property asset on the PROPERTYIFY platform registry."
      />

      <div className={styles.card}>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.fieldsGrid}>
            {/* Title */}
            <div className={styles.field}>
              <label>Property Title / Listing Label *</label>
              <input
                type="text"
                placeholder="e.g. 5 Bedroom Detached Duplex Lekki"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
              />
            </div>

            {/* Price */}
            <div className={styles.field}>
              <label>Valuation Sale Price (NGN) *</label>
              <input
                type="number"
                placeholder="e.g. 85000000"
                value={price}
                onChange={e => setPrice(e.target.value)}
                required
              />
            </div>

            {/* City */}
            <div className={styles.field}>
              <label>City *</label>
              <input
                type="text"
                placeholder="e.g. Lekki Phase 1"
                value={city}
                onChange={e => setCity(e.target.value)}
                required
              />
            </div>

            {/* State */}
            <div className={styles.field}>
              <label>State *</label>
              <select value={state} onChange={e => setState(e.target.value)} required>
                <option value="Lagos">Lagos</option>
                <option value="Abuja">Abuja</option>
                <option value="Oyo">Oyo</option>
                <option value="Rivers">Rivers</option>
              </select>
            </div>

            {/* Address */}
            <div className={styles.field} style={{ gridColumn: 'span 2' }}>
              <label>Physical Address</label>
              <input
                type="text"
                placeholder="e.g. Plot 12, Admiralty Way, Lekki, Lagos"
                value={address}
                onChange={e => setAddress(e.target.value)}
              />
            </div>

            {/* Size */}
            <div className={styles.field}>
              <label>Land/Floor Area Size (Sqm)</label>
              <input
                type="number"
                placeholder="e.g. 450"
                value={size}
                onChange={e => setSize(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={() => { window.location.href = '/seller/properties'; }}>
              Cancel
            </button>
            <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
              {isSubmitting ? 'Registering...' : 'Register Property'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SellerAddProperty;
