import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { propertiesService, verificationService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import styles from './SellerAddProperty.module.css';

function SellerAddProperty() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [propertyType, setPropertyType] = useState('RESIDENTIAL');
  const [streetAddress, setStreetAddress] = useState('');
  const [city, setCity] = useState('');
  const [localGovernmentArea, setLocalGovernmentArea] = useState('');
  const [state, setState] = useState('Lagos');
  const [estimatedValue, setEstimatedValue] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [yearBuilt, setYearBuilt] = useState('');
  const [propertyImage, setPropertyImage] = useState(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !propertyType || !streetAddress || !city || !state) {
      setError('Please fill out all required fields.');
      return;
    }
    
    const numPrice = Number(estimatedValue);
    if (estimatedValue && (isNaN(numPrice) || numPrice <= 0)) {
      setError('Please input a valid positive price.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      const res = await propertiesService.create({
        title,
        description,
        propertyType,
        streetAddress,
        city,
        localGovernmentArea,
        state,
        estimatedValue: numPrice || null,
        bedrooms: bedrooms ? parseInt(bedrooms, 10) : null,
        bathrooms: bathrooms ? parseInt(bathrooms, 10) : null,
        yearBuilt: yearBuilt ? parseInt(yearBuilt, 10) : null
      });
      if (res.success) {
        const propertyId = res.data?.id || res.data;
        
        // Upload image if provided
        if (propertyImage) {
          try {
            const formData = new FormData();
            formData.append('documentType', 'PROPERTY_IMAGE');
            formData.append('documentName', 'Property Main Image');
            formData.append('file', propertyImage);
            await propertiesService.uploadDocument(propertyId, formData);
          } catch (uploadErr) {
            console.error('Failed to upload image', uploadErr);
            alert('Property created but failed to upload image. You can try uploading it later from your dashboard.');
          }
        }

        if (confirm('Property draft created successfully.\n\nWould you like to pay the verification fee now to submit it for listing?')) {
          try {
            await verificationService.create({
              propertyId,
              propertyName: title,
              status: 'pending',
              notes: 'Seller paid and submitted for verification upon creation.'
            });
            alert('Verification fee paid and request submitted!');
          } catch (verErr) {
            alert('Failed to submit verification request. You can try again from your properties dashboard.');
          }
        } else {
          alert('Property saved as draft. You must verify it before it can be listed.');
        }
        navigate('/seller/properties');
      } else {
        setError(res.message || 'Failed to register property listing.');
      }
    } catch (err) {
      setError(err.message || 'Failed to register property listing.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Register New Property"
        subtitle="Fill details below to list your property asset on the PROPERTIFY platform registry."
      />

      <div className={styles.card}>
        {error && <div className={styles.error} style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}
        
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.fieldsGrid}>
            <div className={styles.field} style={{ gridColumn: 'span 2' }}>
              <label>Property Title / Listing Label *</label>
              <input
                type="text"
                placeholder="e.g. 5 Bedroom Detached Duplex Lekki"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
              />
            </div>

            <div className={styles.field} style={{ gridColumn: 'span 2' }}>
              <label>Description</label>
              <textarea
                placeholder="Provide a detailed description"
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={3}
                style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border-color)', borderRadius: '4px' }}
              />
            </div>

            <div className={styles.field}>
              <label>Property Type *</label>
              <select value={propertyType} onChange={e => setPropertyType(e.target.value)} required>
                <option value="RESIDENTIAL">Residential</option>
                <option value="COMMERCIAL">Commercial</option>
                <option value="INDUSTRIAL">Industrial</option>
                <option value="AGRICULTURAL">Agricultural</option>
                <option value="MIXED_USE">Mixed Use</option>
                <option value="LAND">Land</option>
              </select>
            </div>

            <div className={styles.field}>
              <label>Estimated Value (NGN)</label>
              <input
                type="number"
                placeholder="e.g. 85000000"
                value={estimatedValue}
                onChange={e => setEstimatedValue(e.target.value)}
              />
            </div>

            <div className={styles.field} style={{ gridColumn: 'span 2' }}>
              <label>Street Address *</label>
              <input
                type="text"
                placeholder="e.g. Plot 12, Admiralty Way, Lekki"
                value={streetAddress}
                onChange={e => setStreetAddress(e.target.value)}
                required
              />
            </div>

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

            <div className={styles.field}>
              <label>State *</label>
              <select value={state} onChange={e => setState(e.target.value)} required>
                <option value="Lagos">Lagos</option>
                <option value="Abuja">Abuja</option>
                <option value="Oyo">Oyo</option>
                <option value="Rivers">Rivers</option>
              </select>
            </div>
            
            <div className={styles.field}>
              <label>Local Government Area</label>
              <input
                type="text"
                placeholder="e.g. Eti-Osa"
                value={localGovernmentArea}
                onChange={e => setLocalGovernmentArea(e.target.value)}
              />
            </div>
            
            <div className={styles.field}>
              <label>Year Built</label>
              <input
                type="number"
                placeholder="e.g. 2018"
                value={yearBuilt}
                onChange={e => setYearBuilt(e.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label>Bedrooms</label>
              <input
                type="number"
                placeholder="e.g. 5"
                value={bedrooms}
                onChange={e => setBedrooms(e.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label>Bathrooms</label>
              <input
                type="number"
                placeholder="e.g. 6"
                value={bathrooms}
                onChange={e => setBathrooms(e.target.value)}
              />
            </div>

            <div className={styles.field} style={{ gridColumn: 'span 2' }}>
              <label>Property Picture</label>
              <input
                type="file"
                accept="image/*"
                onChange={e => {
                  if (e.target.files && e.target.files.length > 0) {
                    setPropertyImage(e.target.files[0]);
                  }
                }}
              />
            </div>
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={() => navigate('/seller/properties')}>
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
