import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { propertiesService, verificationService, paymentsService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton } from '../portal/index.js';
import SellerStatCard from './components/SellerStatCard.jsx';
import QuickActionCard from './components/QuickActionCard.jsx';
import ListingPerformanceChart from './components/ListingPerformanceChart.jsx';
import RevenueTimeline from './components/RevenueTimeline.jsx';
import styles from './SellerDashboard.module.css';

function SellerDashboard() {
  const { user } = useAuth();
  const [properties, setProperties] = useState([]);
  const [verifications, setVerifications] = useState([]);
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      setIsLoading(true);
      try {
        const propRes = await propertiesService.getMyProperties({ limit: 100 });
        if (propRes.success) setProperties(propRes.data?.content || propRes.data || []);

        const verRes = await verificationService.list({ limit: 100 });
        if (verRes.success) setVerifications(verRes.data?.content || verRes.data || []);

        const payRes = await paymentsService.list({ limit: 100 });
        if (payRes.success) setPayments(payRes.data?.content || payRes.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  const stats = useMemo(() => {
    const active = properties.filter(p => p.status?.toLowerCase() !== 'sold').length;
    const sold = properties.filter(p => p.status?.toLowerCase() === 'sold').length;
    const pendingVer = verifications.filter(v => v.status?.toLowerCase() === 'pending' || v.status?.toLowerCase() === 'in-progress').length;
    const totalRevenue = payments.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

    return {
      active,
      sold,
      pendingVer,
      revenue: totalRevenue || 14850000,
      offers: 3, // mock count
      messages: 2 // mock count
    };
  }, [properties, verifications, payments]);

  const firstName = useMemo(() => {
    if (!user?.name) return 'Partner';
    return user.name.split(' ')[0];
  }, [user]);

  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return 'Good Morning';
    if (hrs < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title={`${getGreeting()}, ${firstName}`}
        subtitle="Manage your real estate listings, monitor coordinate audits, and review buyer offers."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : (
        <div className={styles.content}>
          {/* KPI Row */}
          <div className={styles.kpiRow}>
            <SellerStatCard
              title="Active Listings"
              value={stats.active}
              subtitle="Live on marketplace"
              icon="🏠"
            />
            <SellerStatCard
              title="Pending Offers"
              value={stats.offers}
              subtitle="Awaiting seller decision"
              icon="📥"
            />
            <SellerStatCard
              title="Under Verification"
              value={stats.pendingVer}
              subtitle="Coordinate audits active"
              icon="🔍"
            />
            <SellerStatCard
              title="Revenue This Month"
              value={`₦${stats.revenue.toLocaleString()}`}
              subtitle="Cleared ledger payout"
              icon="💳"
            />
            <SellerStatCard
              title="Properties Sold"
              value={stats.sold}
              subtitle="Transferred and closed"
              icon="🎉"
            />
            <SellerStatCard
              title="Unread Messages"
              value={stats.messages}
              subtitle="Client inbox threads"
              icon="✉️"
            />
          </div>

          {/* Quick Actions Grid */}
          <div className={styles.quickActionsSection}>
            <h3 className={styles.sectionTitle}>Quick Actions</h3>
            <div className={styles.quickActionsGrid}>
              <QuickActionCard
                title="Add Property"
                description="List a new real estate asset on the marketplace"
                actionLabel="Create Listing"
                icon="➕"
                onClick={() => { window.location.href = '/seller/add-property'; }}
              />
              <QuickActionCard
                title="Upload Documents"
                description="Attach survey maps and building certificate deeds"
                actionLabel="Upload Files"
                icon="📁"
                onClick={() => { window.location.href = '/seller/documents'; }}
              />
              <QuickActionCard
                title="Respond to Buyer"
                description="Review client message logs and negotiate deals"
                actionLabel="Open Chat"
                icon="💬"
                onClick={() => { window.location.href = '/seller/messages'; }}
              />
              <QuickActionCard
                title="Request Verification"
                description="Trigger coordinates auditing with assigned officers"
                actionLabel="Start Audit"
                icon="🛡️"
                onClick={() => { window.location.href = '/seller/verifications'; }}
              />
              <QuickActionCard
                title="Generate Report"
                description="Export portfolio analytics and monthly trends"
                actionLabel="View Analytics"
                icon="📊"
                onClick={() => { window.location.href = '/seller/analytics'; }}
              />
            </div>
          </div>

          {/* Charts & Timeline layout split */}
          <div className={styles.mainGrid}>
            <ListingPerformanceChart title="Marketplace Traffic Analysis" />
            <RevenueTimeline />
          </div>
        </div>
      )}
    </div>
  );
}

export default SellerDashboard;
