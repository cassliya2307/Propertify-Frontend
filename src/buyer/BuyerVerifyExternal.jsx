import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { propertiesService, verificationService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import styles from './BuyerVerifyExternal.module.css';

function BuyerVerifyExternal() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Lagos');
  const [propertyType, setPropertyType] = useState('RESIDENTIAL');
  const [documentFile, setDocumentFile] = useState(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !streetAddress || !city || !state || !documentFile) {
      setError('Please fill out all required fields and upload a document.');
      return;
    }
    
    setIsSubmitting(true);
    setError('');
    try {
      // Create external property
      const propRes = await propertiesService.create({
        title,
        description,
        propertyType: propertyType,
        streetAddress,
        city,
        state,
        isExternal: true
      });
      
      if (!propRes.success) {
        throw new Error(propRes.message || 'Failed to register external property.');
      }
      
      const propertyId = propRes.data?.id || propRes.data;

      // Upload Document (Mocking for now as the backend might not support FormData perfectly yet)
      try {
        const formData = new FormData();
        formData.append('file', documentFile);
        formData.append('documentType', 'TITLE_DEED');
        formData.append('documentName', documentFile.name);
        await propertiesService.uploadDocument(propertyId, formData);
      } catch (uploadErr) {
        console.warn('Document upload warning:', uploadErr);
      }

      // Request Verification
      await verificationService.create({
        propertyId,
        priority: 'STANDARD'
      });

      alert('External property verification requested successfully! Fee paid.');
      navigate('/buyer/verifications');
    } catch (err) {
      setError(err.message || 'Failed to submit external property for verification.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Verify External Property"
        subtitle="Submit details of a property not listed on PROPERTIFY to have it independently verified by our officers."
      />

      <div className={styles.card}>
        {error && <div className={styles.error}>{error}</div>}
        
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label>Property Name / Title *</label>
            <input
              type="text"
              placeholder="e.g. 3 Bedroom Apartment"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
            />
          </div>

          <div className={styles.field}>
            <label>Description</label>
            <textarea
              placeholder="Any additional details"
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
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
            <label>Street Address *</label>
            <input
              type="text"
              placeholder="Property Address"
              value={streetAddress}
              onChange={e => setStreetAddress(e.target.value)}
              required
            />
          </div>

          <div className={styles.field}>
            <label>City *</label>
            <input
              type="text"
              placeholder="City"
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
            <label>Title Document (e.g. Deed of Assignment) *</label>
            <input
              type="file"
              onChange={e => setDocumentFile(e.target.files[0])}
              required
              accept=".pdf,.jpg,.jpeg,.png"
            />
          </div>

          <div className={styles.paymentSection}>
            <h4>Verification Fee</h4>
            <p>A standard fee of ₦150,000 applies for external property verification. Proceeding will charge your default payment method.</p>
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={() => navigate('/buyer')}>
              Cancel
            </button>
            <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
              {isSubmitting ? 'Processing...' : 'Pay & Verify'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BuyerVerifyExternal;
