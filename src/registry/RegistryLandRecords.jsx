import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { propertiesService } from '../services/index.js';
import styles from './RegistryLandRecords.module.css';

// ── Sample land records ───────────────────────────────────────────────────────

const SAMPLE_LAND_RECORDS = [
  {
    id: 'LND-001',
    name: 'Lekki Gardens Phase 1 — Block A, Plot 22',
    type: 'Residential',
    parcelNumber: 'PRCL-LG-882-991',
    coordinates: { lat: '6.4650° N', lng: '3.5912° E' },
    landSize: '650 sqm',
    landUse: 'Residential / Single-Family Dwelling',
    govRecords: {
      planningApproval: 'Approved',
      surveyPlan: 'Certified',
      historicalChanges: 4,
    },
    owner: 'Chief Emeka Okonkwo Jnr.',
    state: 'Lagos State',
  },
  {
    id: 'LND-002',
    name: 'Victoria Island Commercial Complex — Suite B',
    type: 'Commercial',
    parcelNumber: 'PRCL-VI-110-004',
    coordinates: { lat: '6.4287° N', lng: '3.4192° E' },
    landSize: '1,200 sqm',
    landUse: 'Commercial / Mixed-Use Development',
    govRecords: {
      planningApproval: 'Approved',
      surveyPlan: 'Certified',
      historicalChanges: 7,
    },
    owner: 'Mrs. Adaeze Chukwu-Obi',
    state: 'Lagos State',
  },
  {
    id: 'LND-003',
    name: 'Abuja FCT Maitama District — Plot 44A',
    type: 'Residential',
    parcelNumber: 'PRCL-AB-044-001',
    coordinates: { lat: '9.0574° N', lng: '7.4898° E' },
    landSize: '880 sqm',
    landUse: 'Residential / Government Quarter',
    govRecords: {
      planningApproval: 'Approved',
      surveyPlan: 'Certified',
      historicalChanges: 2,
    },
    owner: 'Barr. Tunde Badmos (SAN)',
    state: 'FCT Abuja',
  },
  {
    id: 'LND-004',
    name: 'Port Harcourt GRA Phase 3 — Lot 12B',
    type: 'Residential',
    parcelNumber: 'PRCL-PH-334-012',
    coordinates: { lat: '4.8156° N', lng: '7.0498° E' },
    landSize: '520 sqm',
    landUse: 'Residential / Detached Bungalow',
    govRecords: {
      planningApproval: 'Pending',
      surveyPlan: 'In Review',
      historicalChanges: 1,
    },
    owner: 'Engr. Chioma Eze-Nwosu',
    state: 'Rivers State',
  },
  {
    id: 'LND-005',
    name: 'Ikeja Industrial Park — Zone C, Block 7',
    type: 'Industrial',
    parcelNumber: 'PRCL-IK-700-007',
    coordinates: { lat: '6.5954° N', lng: '3.3403° E' },
    landSize: '4,500 sqm',
    landUse: 'Industrial / Light Manufacturing',
    govRecords: {
      planningApproval: 'Approved',
      surveyPlan: 'Certified',
      historicalChanges: 9,
    },
    owner: 'SunRise Industries Nigeria Ltd',
    state: 'Lagos State',
  },
];

// ── Type badge colors ──────────────────────────────────────────────────────────
const TYPE_COLORS = {
  Residential: { bg: '#dbeafe', color: '#1e40af' },
  Commercial:  { bg: '#fef9c3', color: '#854d0e' },
  Industrial:  { bg: '#f3e8ff', color: '#6b21a8' },
  Agricultural:{ bg: '#dcfce7', color: '#166534' },
};

function TypeBadge({ type }) {
  const style = TYPE_COLORS[type] || { bg: '#f1f5f9', color: '#475569' };
  return (
    <span className={styles.typeBadge} style={{ background: style.bg, color: style.color }}>
      {type}
    </span>
  );
}

function ApprovalStatus({ status }) {
  const ok = status === 'Approved' || status === 'Certified';
  const pending = status === 'Pending' || status === 'In Review';

  return (
    <span className={`${styles.approvalBadge} ${ok ? styles.badgeOk : pending ? styles.badgePending : styles.badgeReject}`}>
      {ok ? '✓' : pending ? '⏳' : '✗'} {status}
    </span>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function RegistryLandRecords() {
  const navigate = useNavigate();
  const [allRecords, setAllRecords] = useState(SAMPLE_LAND_RECORDS);
  const [search,     setSearch]     = useState('');
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await propertiesService.list({ limit: 100 });
        if (res?.data) {
          const items = Array.isArray(res.data) ? res.data : res.data.items || [];
          if (items.length > 0) {
            const mapped = items.map(p => ({
              id: p.id,
              name: p.name || p.title || 'Unknown Property',
              type: p.type || 'Residential',
              parcelNumber: p.parcelNumber || `PRCL-${p.id}`,
              coordinates: p.coordinates || { lat: 'N/A', lng: 'N/A' },
              landSize: p.landSize || p.size || 'N/A',
              landUse: p.landUse || p.use || 'Residential',
              govRecords: {
                planningApproval: p.planningApproval || 'Pending',
                surveyPlan: p.surveyPlan || 'In Review',
                historicalChanges: p.historicalChanges || 0,
              },
              owner: p.ownerName || p.owner || 'Unknown',
              state: p.state || 'Nigeria',
            }));
            setAllRecords(mapped.length > 0 ? mapped : SAMPLE_LAND_RECORDS);
          }
        }
      } catch (err) {
        console.error('RegistryLandRecords load error:', err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const filtered = allRecords.filter(r => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      r.name.toLowerCase().includes(q) ||
      r.parcelNumber.toLowerCase().includes(q) ||
      (r.state || '').toLowerCase().includes(q) ||
      (r.type || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className={styles.container}>

      {/* ── Page Header ── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.pageTitle}>Land Records</h1>
          <p className={styles.pageSubtitle}>
            Property Profile Database — Parcel Survey, GIS &amp; Government Records
          </p>
        </div>
        <div className={styles.headerStats}>
          <div className={styles.statPill}>
            <strong>{allRecords.length}</strong>
            <span>Total Parcels</span>
          </div>
          <div className={styles.statPill}>
            <strong>{allRecords.filter(r => r.govRecords.planningApproval === 'Approved').length}</strong>
            <span>Approved</span>
          </div>
          <div className={styles.statPill}>
            <strong>{allRecords.filter(r => r.govRecords.planningApproval === 'Pending').length}</strong>
            <span>Pending</span>
          </div>
        </div>
      </div>

      {/* ── Search Bar ── */}
      <div className={styles.searchBar}>
        <svg className={styles.searchIcon} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          className={styles.searchInput}
          placeholder="Search by property name, parcel number, type or state…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {search && (
          <button className={styles.clearBtn} onClick={() => setSearch('')} aria-label="Clear search">
            ✕
          </button>
        )}
      </div>

      {/* ── Loading ── */}
      {loading && (
        <div className={styles.loaderWrap}>
          <div className={styles.loader} />
          <span>Loading land records…</span>
        </div>
      )}

      {/* ── Records Grid (2 columns) ── */}
      {!loading && (
        <>
          {filtered.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>🗺️</div>
              <div className={styles.emptyTitle}>No Land Records Found</div>
              <div className={styles.emptyDesc}>Try a different search term or clear the filter.</div>
            </div>
          ) : (
            <div className={styles.recordsGrid}>
              {filtered.map(record => (
                <div key={record.id} className={styles.landCard}>

                  {/* Card Header */}
                  <div className={styles.cardHeader}>
                    <div className={styles.cardHeaderText}>
                      <TypeBadge type={record.type} />
                      <h3 className={styles.cardTitle}>{record.name}</h3>
                      <span className={styles.parcelNum}>{record.parcelNumber}</span>
                    </div>
                    <div className={styles.ownerPill}>
                      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                      </svg>
                      {record.owner}
                    </div>
                  </div>

                  <div className={styles.cardBody}>
                    {/* Coordinates */}
                    <div className={styles.coordsRow}>
                      <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#2563eb" strokeWidth="2">
                        <circle cx="12" cy="10" r="3" /><path d="M12 21.7C17.3 17 20 13 20 10a8 8 0 1 0-16 0c0 3 2.7 6.9 8 11.7z" />
                      </svg>
                      <span>Lat: {record.coordinates.lat}</span>
                      <span className={styles.coordSep}>|</span>
                      <span>Lng: {record.coordinates.lng}</span>
                      <span className={styles.coordSep}>|</span>
                      <span>{record.state}</span>
                    </div>

                    {/* Specs */}
                    <div className={styles.specsRow}>
                      <div className={styles.specItem}>
                        <label>Land Size</label>
                        <strong>{record.landSize}</strong>
                      </div>
                      <div className={styles.specItem}>
                        <label>Land Use</label>
                        <strong>{record.landUse}</strong>
                      </div>
                    </div>

                    {/* GIS Preview */}
                    <div className={styles.gisPreview}>
                      <div className={styles.gisLabel}>
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2">
                          <polygon points="3 11 12 2 21 11 21 22 3 22" />
                        </svg>
                        GIS Preview — {record.parcelNumber}
                      </div>
                      <div className={styles.gisGrid} />
                    </div>

                    {/* Government Records */}
                    <div className={styles.govSection}>
                      <div className={styles.govTitle}>
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#0f172a" strokeWidth="2">
                          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        </svg>
                        Government Records
                      </div>
                      <div className={styles.govItems}>
                        <div className={styles.govItem}>
                          <span className={styles.govItemLabel}>Planning Approval</span>
                          <ApprovalStatus status={record.govRecords.planningApproval} />
                        </div>
                        <div className={styles.govItem}>
                          <span className={styles.govItemLabel}>Survey Plan</span>
                          <ApprovalStatus status={record.govRecords.surveyPlan} />
                        </div>
                        <div className={styles.govItem}>
                          <span className={styles.govItemLabel}>Historical Changes</span>
                          <span className={styles.changeCount}>{record.govRecords.historicalChanges} changes on record</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className={styles.cardFooter}>
                    <button
                      className={styles.viewBtn}
                      onClick={() => navigate(`/registry/land-records/${record.id}`)}
                    >
                      View Full Record
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
