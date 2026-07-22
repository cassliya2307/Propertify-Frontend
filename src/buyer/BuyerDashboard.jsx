import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import {
  propertiesService,
  verificationService,
  paymentsService,
  insuranceService,
  usersService
} from '../services/index.js';

// Custom reusable components
import PropertyCard from './components/PropertyCard.jsx';
import RecommendationCarousel from './components/RecommendationCarousel.jsx';
import PurchaseTimeline from './components/PurchaseTimeline.jsx';
import TrustScoreCard from './components/TrustScoreCard.jsx';
import VerificationCard from './components/VerificationCard.jsx';
import PaymentCard from './components/PaymentCard.jsx';
import InsuranceCard from './components/InsuranceCard.jsx';
import NotificationList from './components/NotificationList.jsx';
import ActivityTimeline from './components/ActivityTimeline.jsx';
import QuickActionCard from './components/QuickActionCard.jsx';
import HeroPropertyCarousel from '../components/hero/HeroPropertyCarousel.jsx';
import AnimatedCounter from '../components/ui/AnimatedCounter.jsx';

import styles from './BuyerDashboard.module.css';

function BuyerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Component Data States
  const [properties, setProperties] = useState([]);
  const [verifications, setVerifications] = useState([]);
  const [escrows, setEscrows] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activities, setActivities] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Derived state calculations
  const firstName = useMemo(() => {
    return user?.name?.split(' ')[0] || 'Buyer Partner';
  }, [user]);

  const favoritesCount = useMemo(() => favorites.length, [favorites]);

  const activeVerificationsCount = useMemo(() => {
    return verifications.filter(v => v.status !== 'verified' && v.status !== 'completed' && v.status !== 'rejected').length;
  }, [verifications]);

  const activePurchaseRequestsCount = useMemo(() => {
    return escrows.filter(e => e.status === 'held' || e.status === 'disputed').length;
  }, [escrows]);

  const escrowBalanceSum = useMemo(() => {
    return escrows
      .filter(e => e.status === 'held')
      .reduce((sum, current) => sum + (Number(current.amount) || 0), 0);
  }, [escrows]);

  const insurancePoliciesCount = useMemo(() => {
    return policies.filter(p => p.status === 'active').length;
  }, [policies]);

  // Load dashboard data from services
  useEffect(() => {
    async function loadDashboardData() {
      setIsLoading(true);

      // Helper to safely extract arrays (handles both Paginated backend and Mock array returns)
      const extractArray = (res) => {
        if (!res?.success || !res?.data) return [];
        const content = res.data.content || res.data;
        return Array.isArray(content) ? content : [];
      };

      // 1. Get properties
      const propRes = await propertiesService.list({ limit: 4 }).catch(e => ({ success: false }));
      setProperties(extractArray(propRes));

      // 2. Load favorites list
      const storedFavs = JSON.parse(localStorage.getItem('propertify_buyer_favorites') || '[]');
      setFavorites(Array.isArray(storedFavs) ? storedFavs : []);

      // 3. Get verifications
      const verifRes = await verificationService.myVerifications().catch(e => ({ success: false }));
      setVerifications(extractArray(verifRes));

      // 4. Get escrows
      const escrowRes = await paymentsService.listEscrows().catch(e => ({ success: false }));
      setEscrows(extractArray(escrowRes));

      // 5. Get insurance policies
      const policyRes = await insuranceService.list ? await insuranceService.list().catch(e => ({ success: false })) : await insuranceService.getMyPolicies().catch(e => ({ success: false }));
      setPolicies(extractArray(policyRes));

      // 6. Get activities
      if (user?.id) {
        const actRes = await usersService.getActivity(user.id).catch(e => ({ success: false }));
        const actArray = extractArray(actRes);
        const mapped = actArray.map(act => ({
          type: act.text?.toLowerCase().includes('payment') ? 'payment' :
                act.text?.toLowerCase().includes('verify') ? 'verify' :
                act.text?.toLowerCase().includes('document') ? 'upload' :
                act.text?.toLowerCase().includes('report') ? 'report' :
                act.text?.toLowerCase().includes('saved') ? 'save' : 'view',
          title: act.text || 'Activity',
          time: act.time || new Date().toISOString(),
          description: act.text || 'System Activity'
        }));
        setActivities(mapped);
      }

      // 7. Get notifications
      const notifRes = await usersService.getNotifications().catch(e => ({ success: false }));
      setNotifications(extractArray(notifRes));

      setIsLoading(false);
    }

    loadDashboardData();
  }, [user]);

  // Bookmark Toggle
  const handleSaveToggle = (propId) => {
    let nextFavs;
    if (favorites.includes(propId)) {
      nextFavs = favorites.filter(id => id !== propId);
    } else {
      nextFavs = [...favorites, propId];
    }
    setFavorites(nextFavs);
    localStorage.setItem('propertify_buyer_favorites', JSON.stringify(nextFavs));
  };

  const handleRenewPolicy = async (policyId) => {
    try {
      const res = await insuranceService.renew(policyId);
      if (res.success) {
        alert('Insurance policy renewed successfully!');
        // Refresh policies list
        const policyRes = await insuranceService.list().catch(e => ({ success: false }));
        if (policyRes?.success && policyRes.data) {
          const content = policyRes.data.content || policyRes.data;
          setPolicies(Array.isArray(content) ? content : []);
        }
      }
    } catch {
      alert('Failed to renew policy.');
    }
  };

  const handleMarkNotifRead = (notifId) => {
    setNotifications(prev =>
      prev.map(n => (n.id === notifId ? { ...n, read: true } : n))
    );
  };

  const handlePropertyDetails = (property) => {
    navigate('/buyer/browse');
  };

  if (isLoading) {
    return (
      <div className={styles.loadingWrapper}>
        <div className={styles.spinner} />
      </div>
    );
  }

  // Get primary active verification and purchase tracking details if available
  const activeVerification = verifications[0] || { id: 'N/A', propertyName: 'No active audits', status: 'pending', progress: 0 };
  const currentPurchaseStage = escrows[0] ? 'Payment' : 'Saved';

  return (
    <div className={styles.container}>
      {/* HERO SECTION */}
      <section className={styles.hero} aria-label="Welcome banner">
        <div className={styles.heroContent}>
          <h1 className={styles.welcome}>Welcome back, {firstName}</h1>
          <p className={styles.subtext}>
            Discover verified assets, review trust metrics, and securely transact through protected escrow.
          </p>
        </div>

        {/* METRICS HUD */}
        <div className={styles.metricsHud}>
          <div className={styles.hudMetric}>
            <span className={styles.hudLabel}>Bookmarked Assets</span>
            <strong className={styles.hudValue}>
              <AnimatedCounter value={favoritesCount} />
            </strong>
          </div>
          <div className={styles.hudMetric}>
            <span className={styles.hudLabel}>Under Verification</span>
            <strong className={styles.hudValue}>
              <AnimatedCounter value={activeVerificationsCount} />
            </strong>
          </div>
          <div className={styles.hudMetric}>
            <span className={styles.hudLabel}>Active Acquisitions</span>
            <strong className={styles.hudValue}>
              <AnimatedCounter value={activePurchaseRequestsCount} />
            </strong>
          </div>
          <div className={styles.hudMetric}>
            <span className={styles.hudLabel}>Protected Escrow</span>
            <strong className={styles.hudValue}>
              <AnimatedCounter value={`₦${escrowBalanceSum}`} />
            </strong>
          </div>
          <div className={styles.hudMetric}>
            <span className={styles.hudLabel}>Active Policies</span>
            <strong className={styles.hudValue}>
              <AnimatedCounter value={insurancePoliciesCount} />
            </strong>
          </div>
        </div>
      </section>

      {/* PREMIUM PROPERTY CAROUSEL */}
      <HeroPropertyCarousel />

      {/* DASHBOARD COCKPIT CONTENT */}
      <div className={styles.layoutGrid}>
        
        {/* LEFT COLUMN: MAIN WORKFLOW */}
        <div className={styles.mainColumn}>
          {/* Purchase Timeline */}
          <PurchaseTimeline currentStage={currentPurchaseStage} />

          {/* Recommended Property Carousel */}
          <RecommendationCarousel
            properties={properties}
            favorites={favorites}
            onSave={handleSaveToggle}
            onViewDetails={handlePropertyDetails}
          />

          {/* Payments summary and transactions */}
          <PaymentCard
            escrowBalance={escrowBalanceSum}
            verificationFees={150000}
            insurancePayments={350000}
            transactions={escrows}
          />

          {/* Active Verification card status */}
          <div className={styles.sectionWrapper}>
            <h3 className={styles.sectionTitle}>Asset Verification Filing</h3>
            {verifications.length > 0 ? (
              verifications.map(v => (
                <div key={v.id} style={{ marginBottom: '1rem' }}>
                  <VerificationCard verification={v} />
                </div>
              ))
            ) : (
              <VerificationCard verification={{ id: 'N/A', propertyName: 'No active audits', status: 'pending', progress: 0 }} />
            )}
          </div>

          {/* Active Insurance Policy */}
          {policies.length > 0 && (
            <div className={styles.sectionWrapper}>
              <h3 className={styles.sectionTitle}>Active Protection Policies</h3>
              <div className={styles.insuranceGrid}>
                {policies.slice(0, 2).map(p => (
                  <InsuranceCard key={p.id} policy={p} onRenew={handleRenewPolicy} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: INSIGHTS & ACTIONS */}
        <div className={styles.sideColumn}>
          
          {/* Trust Score Audit */}
          <TrustScoreCard score={88} />

          {/* Quick Actions Shortcuts */}
          <div className={styles.sideCard}>
            <h3 className={styles.sideTitle}>Quick Actions</h3>
            <div className={styles.actionsGrid}>
              <QuickActionCard
                title="Browse Properties"
                description="Search verified directories"
                icon={
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                  </svg>
                }
                onClick={() => navigate('/buyer/browse')}
              />
              <QuickActionCard
                title="Track Purchase"
                description="Monitor escrow & deeds transfer"
                icon={
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                  </svg>
                }
                onClick={() => navigate('/buyer/purchases')}
              />
              <QuickActionCard
                title="Upload Documents"
                description="Submit land deeds & survey plans"
                icon={
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
                  </svg>
                }
                onClick={() => navigate('/buyer/documents')}
              />
              <QuickActionCard
                title="Verify External Property"
                description="Verify unlisted real estate"
                icon={
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                    <polyline points="22 4 12 14.01 9 11.01"/>
                  </svg>
                }
                onClick={() => navigate('/buyer/verify-external')}
              />
              <QuickActionCard
                title="Contact Support"
                description="Get help from verification officers"
                icon={
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                  </svg>
                }
                onClick={() => navigate('/buyer/support')}
              />
            </div>
          </div>

          {/* System Alerts & Notifications */}
          <NotificationList
            notifications={notifications}
            onMarkRead={handleMarkNotifRead}
          />

          {/* User activity log timeline */}
          <ActivityTimeline activities={activities} />

        </div>
      </div>
    </div>
  );
}

export default BuyerDashboard;
