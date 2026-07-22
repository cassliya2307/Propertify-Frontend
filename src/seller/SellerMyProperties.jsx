import { useEffect, useState } from 'react';
import { propertiesService, verificationService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalEmptyState, PortalLoadingSkeleton } from '../portal/index.js';
import ListingCard from './components/ListingCard.jsx';
import styles from './SellerMyProperties.module.css';

function SellerMyProperties() {
  const [properties, setProperties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadProperties = async () => {
    setIsLoading(true);
    try {
      const res = await propertiesService.getMyProperties({ limit: 100 });
      if (res.success) setProperties(res.data?.content || res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProperties();
  }, []);

  const handleEdit = (id) => {
    alert(`Editing details for listing ID: ${id}...`);
    window.location.href = `/seller/add-property?edit=${id}`;
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to permanently delete this listing?')) return;
    try {
      const res = await propertiesService.delete(id);
      if (res.success) {
        setProperties(prev => prev.filter(p => p.id !== id));
        alert('Listing deleted successfully.');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to delete listing.');
    }
  };

  const handleViewDetails = (id) => {
    alert(`Viewing detail overview audit page for listing ID: ${id}`);
  };

  const handleRequestVerification = async (id, title) => {
    if (!confirm(`Are you sure you want to pay the verification fee and submit ${title} for verification?`)) return;
    try {
      await verificationService.create({
        propertyId: id,
        propertyName: title,
        status: 'pending',
        notes: 'Seller paid and submitted for verification.'
      });
      alert(`Verification fee paid. Request submitted for ${title}!`);
      loadProperties(); // Reload properties
    } catch (err) {
      alert('Verification request failed.');
    }
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="My Listings"
        subtitle="Manage your registered property assets, update pricing, or review trust index status."
        actions={
          <button className={styles.addBtn} onClick={() => { window.location.href = '/seller/add-property'; }}>
            + Create Listing
          </button>
        }
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : properties.length === 0 ? (
        <PortalEmptyState
          title="No registered properties"
          description="Register your real estate assets, update prices, or review trust index status."
          actionLabel="Create Listing"
          onAction={() => window.location.href = '/seller/add-property'}
        />
      ) : (
        <div className={styles.grid}>
          {properties.map(p => (
            <ListingCard
              key={p.id}
              listing={p}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onViewDetails={handleViewDetails}
              onRequestVerification={handleRequestVerification}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default SellerMyProperties;
