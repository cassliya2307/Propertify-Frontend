import { useState, useEffect } from 'react';
import {
  propertiesService,
  verificationService,
} from '../services/index.js';
import OwnershipRecordCard from './components/OwnershipRecordCard.jsx';
import styles from './RegistryOwnership.module.css';

// ── Static sample records ─────────────────────────────────────────────────────

const SAMPLE_RECORDS = [
  {
    id: 'PROP-NG-001',
    propertyName: 'Lekki Gardens Phase 1, Plot 22',
    parcelNumber: 'PRCL-LG-882-991',
    ownerName: 'Chief Emeka Okonkwo Jnr.',
    previousOwners: ['Lagos Land Corp Ltd (2018)', 'Chief Obi Nwosu (2012)', 'Federal Housing Auth. (2005)'],
    trustScore: 96,
    verificationStatus: 'verified',
    legalStatus: 'clean',
    inspectionStatus: 'passed',
    certificateNumber: 'CTF-2021-00882',
    surveyNumber: 'SRV-LGS-2019-4412',
    titleNumber: 'TIT-LGS-2021-991',
  },
  {
    id: 'PROP-NG-002',
    propertyName: 'Victoria Island Terrace Block B, Unit 4',
    parcelNumber: 'PRCL-VI-110-004',
    ownerName: 'Mrs. Adaeze Chukwu-Obi',
    previousOwners: ['Apex Realty Ltd (2016)', 'V.I. Development Corp (2009)'],
    trustScore: 89,
    verificationStatus: 'verified',
    legalStatus: 'clean',
    inspectionStatus: 'passed',
    certificateNumber: 'CTF-2020-00110',
    surveyNumber: 'SRV-LGS-2017-8821',
    titleNumber: 'TIT-LGS-2020-004',
  },
  {
    id: 'PROP-NG-003',
    propertyName: 'Ikeja GRA Block 3, Unit 5',
    parcelNumber: 'PRCL-IK-334-005',
    ownerName: 'Alhaji Musa Ibrahim Bashir',
    previousOwners: ['Ibrahim Family Trust (2014)', 'Lagos State Govt. Allocation (2001)'],
    trustScore: 78,
    verificationStatus: 'pending',
    legalStatus: 'under review',
    inspectionStatus: 'pending',
    certificateNumber: 'CTF-PENDING',
    surveyNumber: 'SRV-LGS-2014-2201',
    titleNumber: 'TIT-LGS-PENDING',
  },
  {
    id: 'PROP-NG-004',
    propertyName: 'Ajah Waterfront Estate, Lot 9',
    parcelNumber: 'PRCL-AJ-770-009',
    ownerName: 'Dr. Funmi Adeleke-Taiwo',
    previousOwners: ['Waterfront Estates Ltd (2020)', 'Zenith Properties (2015)'],
    trustScore: 92,
    verificationStatus: 'verified',
    legalStatus: 'clean',
    inspectionStatus: 'passed',
    certificateNumber: 'CTF-2023-00770',
    surveyNumber: 'SRV-LGS-2020-9910',
    titleNumber: 'TIT-LGS-2023-009',
  },
  {
    id: 'PROP-NG-005',
    propertyName: 'Abuja FCT Maitama District, Plot 44A',
    parcelNumber: 'PRCL-AB-044-001',
    ownerName: 'Barr. Tunde Badmos (SAN)',
    previousOwners: ['FCT Allocation Board (2017)'],
    trustScore: 99,
    verificationStatus: 'verified',
    legalStatus: 'clean',
    inspectionStatus: 'passed',
    certificateNumber: 'CTF-2022-00044',
    surveyNumber: 'SRV-FCT-2017-4401',
    titleNumber: 'TIT-FCT-2022-001',
  },
];

// ── Advanced Search Form ───────────────────────────────────────────────────────

const INITIAL_FORM = {
  ownerName:         '',
  propertyName:      '',
  parcelNumber:      '',
  certificateNumber: '',
  surveyNumber:      '',
  titleNumber:       '',
};

// ── Component ─────────────────────────────────────────────────────────────────

export default function RegistryOwnership() {
  const [formData,  setFormData]  = useState(INITIAL_FORM);
  const [searched,  setSearched]  = useState(false);
  const [loading,   setLoading]   = useState(false);
  const [results,   setResults]   = useState([]);
  const [allRecords, setAllRecords] = useState(SAMPLE_RECORDS);

  // Load initial records from API
  useEffect(() => {
    async function loadInitial() {
      try {
        const [propRes, verRes] = await Promise.allSettled([
          propertiesService.list({ limit: 100 }),
          verificationService.list({ limit: 100 }),
        ]);

        // Merge data if available, otherwise keep sample
        if (propRes.status === 'fulfilled' && propRes.value?.data) {
          const items = Array.isArray(propRes.value.data)
            ? propRes.value.data
            : propRes.value.data.items || [];
          if (items.length > 0) {
            // Map API data into our card format
            const mapped = items.map(p => ({
              id: p.id,
              propertyName: p.name || p.title || 'Unknown Property',
              parcelNumber: p.parcelNumber || `PRCL-${p.id}`,
              ownerName: p.ownerName || p.owner || 'Unknown Owner',
              previousOwners: p.previousOwners || [],
              trustScore: p.trustScore || 85,
              verificationStatus: p.verificationStatus || 'pending',
              legalStatus: p.legalStatus || 'clean',
              inspectionStatus: p.inspectionStatus || 'pending',
              certificateNumber: p.certificateNumber || 'CTF-PENDING',
              surveyNumber: p.surveyNumber || 'SRV-PENDING',
              titleNumber: p.titleNumber || 'TIT-PENDING',
            }));
            setAllRecords(mapped.length > 0 ? mapped : SAMPLE_RECORDS);
          }
        }
      } catch (err) {
        console.error('RegistryOwnership load error:', err);
      }
    }

    loadInitial();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }

  function handleSearch(e) {
    e.preventDefault();
    setLoading(true);
    setSearched(true);

    // Client-side filter across all records
    setTimeout(() => {
      const q = Object.entries(formData)
        .filter(([, v]) => v.trim() !== '')
        .map(([k, v]) => [k, v.trim().toLowerCase()]);

      if (q.length === 0) {
        setResults(allRecords);
      } else {
        const filtered = allRecords.filter(rec => {
          return q.every(([key, val]) => {
            const recVal = (rec[key] || '').toLowerCase();
            return recVal.includes(val);
          });
        });
        setResults(filtered);
      }

      setLoading(false);
    }, 400);
  }

  function handleReset() {
    setFormData(INITIAL_FORM);
    setSearched(false);
    setResults([]);
  }

  return (
    <div className={styles.container}>

      {/* ── Page Header ── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.pageTitle}>Ownership Records</h1>
          <p className={styles.pageSubtitle}>
            National Land Title Registry — Advanced Ownership Search &amp; Verification
          </p>
        </div>
        <div className={styles.headerBadge}>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          Government Verified Database
        </div>
      </div>

      {/* ── Advanced Search Panel ── */}
      <div className={styles.searchPanel}>
        <div className={styles.searchPanelHeader}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <span>Advanced Property Search</span>
        </div>

        <form onSubmit={handleSearch}>
          <div className={styles.searchGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel}>Owner Name</label>
              <input
                className={styles.searchInput}
                type="text"
                name="ownerName"
                placeholder="e.g. Chief Emeka Okonkwo"
                value={formData.ownerName}
                onChange={handleChange}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel}>Property Name</label>
              <input
                className={styles.searchInput}
                type="text"
                name="propertyName"
                placeholder="e.g. Lekki Gardens"
                value={formData.propertyName}
                onChange={handleChange}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel}>Parcel Number</label>
              <input
                className={styles.searchInput}
                type="text"
                name="parcelNumber"
                placeholder="e.g. PRCL-LG-882-991"
                value={formData.parcelNumber}
                onChange={handleChange}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel}>Certificate Number</label>
              <input
                className={styles.searchInput}
                type="text"
                name="certificateNumber"
                placeholder="e.g. CTF-2021-00882"
                value={formData.certificateNumber}
                onChange={handleChange}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel}>Survey Number</label>
              <input
                className={styles.searchInput}
                type="text"
                name="surveyNumber"
                placeholder="e.g. SRV-LGS-2019-4412"
                value={formData.surveyNumber}
                onChange={handleChange}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel}>Title Number</label>
              <input
                className={styles.searchInput}
                type="text"
                name="titleNumber"
                placeholder="e.g. TIT-LGS-2021-991"
                value={formData.titleNumber}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className={styles.searchActions}>
            <button type="submit" className={styles.searchBtn} disabled={loading}>
              {loading ? (
                <span className={styles.btnLoader} />
              ) : (
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              )}
              {loading ? 'Searching…' : 'Search Registry'}
            </button>

            {searched && (
              <button type="button" className={styles.resetBtn} onClick={handleReset}>
                Clear Search
              </button>
            )}
          </div>
        </form>
      </div>

      {/* ── Results Section ── */}
      {searched && (
        <div className={styles.resultsSection}>
          <div className={styles.resultsHeader}>
            <div className={styles.resultsTitle}>
              Search Results
              <span className={styles.resultsCount}>{results.length} record{results.length !== 1 ? 's' : ''} found</span>
            </div>
          </div>

          {results.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>🔍</div>
              <div className={styles.emptyTitle}>No Ownership Records Found</div>
              <div className={styles.emptyDesc}>
                No records match your search criteria. Please verify the details and try again.
              </div>
            </div>
          ) : (
            <div className={styles.recordsGrid}>
              {results.map(record => (
                <OwnershipRecordCard key={record.id} record={record} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Initial state — show sample records ── */}
      {!searched && (
        <div className={styles.resultsSection}>
          <div className={styles.resultsHeader}>
            <div className={styles.resultsTitle}>
              All Ownership Records
              <span className={styles.resultsCount}>{allRecords.length} records on file</span>
            </div>
            <span className={styles.sampleTag}>Showing registry overview</span>
          </div>
          <div className={styles.recordsGrid}>
            {allRecords.map(record => (
              <OwnershipRecordCard key={record.id} record={record} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
