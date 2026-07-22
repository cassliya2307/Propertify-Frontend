import { useState, useEffect } from 'react';
import { usersService } from '../../services/index.js';
import styles from './PropertyModal.module.css';

const PROP_TYPES = [
  { value: 'residential', label: 'Residential' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'industrial', label: 'Industrial' },
  { value: 'agricultural', label: 'Agricultural' },
  { value: 'mixed-use', label: 'Mixed-Use' }
];

const STATES_CITIES = [
  { state: 'Lagos', cities: ['Lekki', 'Ikoyi', 'Victoria Island', 'Ikeja', 'Epe'] },
  { state: 'FCT Abuja', cities: ['Maitama', 'Asokoro', 'Wuse', 'Gwarinpa'] },
  { state: 'Rivers', cities: ['Port Harcourt', 'Obio-Akpor'] },
  { state: 'Oyo', cities: ['Ibadan', 'Ogbomosho'] },
  { state: 'Kano', cities: ['Kano City'] }
];

function PropertyModal({ mode, property, onClose, onSave }) {
  const isEdit = mode === 'edit';
  const [owners, setOwners] = useState([]);
  const [isLoadingOwners, setIsLoadingOwners] = useState(true);

  const [form, setForm] = useState({
    title: property?.title || '',
    type: property?.type || 'residential',
    address: property?.address || '',
    state: property?.state || 'Lagos',
    city: property?.city || 'Lekki',
    gps: property?.gps || '',
    ownerId: property?.ownerId || '',
    size: property?.size || '',
    price: property?.price || '',
    description: property?.description || '',
    images: property?.images || ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80'],
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    async function loadOwners() {
      try {
        const res = await usersService.getUsers({ role: 'customer', limit: 100 });
        if (res.success) {
          const list = res.data || [];
          setOwners(list);
          if (!isEdit && list.length > 0 && !form.ownerId) {
            setForm(prev => ({ ...prev, ownerId: list[0].id }));
          }
        }
      } catch (err) {
        console.error('Failed to load owners');
      } finally {
        setIsLoadingOwners(false);
      }
    }
    loadOwners();
  }, [isEdit, form.ownerId]);

  const selectedStateObj = STATES_CITIES.find(s => s.state === form.state);
  const citiesForState = selectedStateObj ? selectedStateObj.cities : [];

  const handleStateChange = (e) => {
    const nextState = e.target.value;
    const nextStateObj = STATES_CITIES.find(s => s.state === nextState);
    const firstCity = nextStateObj ? nextStateObj.cities[0] : '';
    setForm(prev => ({ ...prev, state: nextState, city: firstCity }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = 'Property name is required.';
    if (!form.address.trim()) newErrors.address = 'Address is required.';
    if (!form.size.trim()) newErrors.size = 'Land size is required (e.g. 500 sqm).';
    if (!form.price || Number(form.price) <= 0) newErrors.price = 'Property value must be greater than 0.';
    if (!form.gps.trim()) newErrors.gps = 'GPS Coordinates are required.';
    if (!form.description.trim()) newErrors.description = 'Description is required.';
    if (!form.ownerId) newErrors.ownerId = 'Owner must be selected.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    // Find owner details
    const selectedOwner = owners.find(o => o.id === form.ownerId);
    const ownerName = selectedOwner ? selectedOwner.name : 'Unknown Owner';

    // Map frontend 'form' fields to backend DTO fields
    const payload = {
      ...(isEdit ? { id: property.id, createdDate: property.createdDate, status: property.status, trustScore: property.trustScore, insuranceStatus: property.insuranceStatus } : {}),
      title: form.title,
      description: form.description,
      propertyType: form.type.toUpperCase().replace('-', '_'), // e.g. 'residential' -> 'RESIDENTIAL', 'mixed-use' -> 'MIXED_USE'
      streetAddress: form.address,
      city: form.city,
      state: form.state,
      estimatedValue: Number(form.price),
      ownerId: form.ownerId,
      ownerName: ownerName,
      // Pass extra info like size/gps if backend allows or keep in description
    };

    onSave(payload);
  };

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-label={isEdit ? 'Edit Property' : 'Register Property'}>
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
            </div>
            <div>
              <h2 className={styles.title}>{isEdit ? 'Edit Property' : 'Register Property'}</h2>
              <p className={styles.subtitle}>{isEdit ? 'Modify property parameters and registry details.' : 'Register a new property asset in the platform database.'}</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close modal">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.scrollBody}>
            {/* Grid 2 Columns */}
            <div className={styles.grid}>
              {/* Property Name */}
              <div className={styles.field}>
                <label htmlFor="title">Property Name</label>
                <input
                  id="title"
                  type="text"
                  className={`${styles.input} ${errors.title ? styles.inputError : ''}`}
                  placeholder="e.g. Luxury 5-Bedroom Duplex"
                  value={form.title}
                  onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
                />
                {errors.title && <span className={styles.errorText}>{errors.title}</span>}
              </div>

              {/* Property Type */}
              <div className={styles.field}>
                <label htmlFor="type">Property Type</label>
                <select
                  id="type"
                  className={styles.select}
                  value={form.type}
                  onChange={e => setForm(prev => ({ ...prev, type: e.target.value }))}
                >
                  {PROP_TYPES.map(t => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>

              {/* Address */}
              <div className={`${styles.field} ${styles.fullWidth}`}>
                <label htmlFor="address">Address</label>
                <input
                  id="address"
                  type="text"
                  className={`${styles.input} ${errors.address ? styles.inputError : ''}`}
                  placeholder="Plot number, street name, layout"
                  value={form.address}
                  onChange={e => setForm(prev => ({ ...prev, address: e.target.value }))}
                />
                {errors.address && <span className={styles.errorText}>{errors.address}</span>}
              </div>

              {/* State */}
              <div className={styles.field}>
                <label htmlFor="state">State</label>
                <select
                  id="state"
                  className={styles.select}
                  value={form.state}
                  onChange={handleStateChange}
                >
                  {STATES_CITIES.map(s => (
                    <option key={s.state} value={s.state}>{s.state}</option>
                  ))}
                </select>
              </div>

              {/* City */}
              <div className={styles.field}>
                <label htmlFor="city">City</label>
                <select
                  id="city"
                  className={styles.select}
                  value={form.city}
                  onChange={e => setForm(prev => ({ ...prev, city: e.target.value }))}
                >
                  {citiesForState.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* GPS Coordinates */}
              <div className={styles.field}>
                <label htmlFor="gps">GPS Coordinates</label>
                <input
                  id="gps"
                  type="text"
                  className={`${styles.input} ${errors.gps ? styles.inputError : ''}`}
                  placeholder="e.g. 6.4281° N, 3.4219° E"
                  value={form.gps}
                  onChange={e => setForm(prev => ({ ...prev, gps: e.target.value }))}
                />
                {errors.gps && <span className={styles.errorText}>{errors.gps}</span>}
              </div>

              {/* Owner */}
              <div className={styles.field}>
                <label htmlFor="ownerId">Property Owner</label>
                <select
                  id="ownerId"
                  className={`${styles.select} ${errors.ownerId ? styles.inputError : ''}`}
                  value={form.ownerId}
                  onChange={e => setForm(prev => ({ ...prev, ownerId: e.target.value }))}
                  disabled={isLoadingOwners}
                >
                  {isLoadingOwners ? (
                    <option value="">Loading owners...</option>
                  ) : owners.length === 0 ? (
                    <option value="">No customer accounts found</option>
                  ) : (
                    owners.map(o => (
                      <option key={o.id} value={o.id}>{o.name} ({o.email})</option>
                    ))
                  )}
                </select>
                {errors.ownerId && <span className={styles.errorText}>{errors.ownerId}</span>}
              </div>

              {/* Land Size */}
              <div className={styles.field}>
                <label htmlFor="size">Land Size</label>
                <input
                  id="size"
                  type="text"
                  className={`${styles.input} ${errors.size ? styles.inputError : ''}`}
                  placeholder="e.g. 600 sqm or 2 acres"
                  value={form.size}
                  onChange={e => setForm(prev => ({ ...prev, size: e.target.value }))}
                />
                {errors.size && <span className={styles.errorText}>{errors.size}</span>}
              </div>

              {/* Property Value (Price) */}
              <div className={styles.field}>
                <label htmlFor="price">Property Value (NGN)</label>
                <input
                  id="price"
                  type="number"
                  className={`${styles.input} ${errors.price ? styles.inputError : ''}`}
                  placeholder="e.g. 150000000"
                  value={form.price}
                  onChange={e => setForm(prev => ({ ...prev, price: e.target.value }))}
                />
                {errors.price && <span className={styles.errorText}>{errors.price}</span>}
              </div>

              {/* Description */}
              <div className={`${styles.field} ${styles.fullWidth}`}>
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  className={`${styles.textarea} ${errors.description ? styles.inputError : ''}`}
                  placeholder="Describe building assets, structures, surrounding areas, estate conditions..."
                  value={form.description}
                  onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
                  rows="4"
                />
                {errors.description && <span className={styles.errorText}>{errors.description}</span>}
              </div>
            </div>
          </div>

          <div className={styles.footer}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={styles.saveBtn}>
              {isEdit ? 'Save Changes' : 'Register Property'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PropertyModal;
