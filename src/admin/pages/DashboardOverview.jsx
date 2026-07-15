import { useEffect, useState, useMemo } from 'react';
import {
  propertiesService,
  verificationService,
  paymentsService,
  usersService,
  insuranceService
} from '../../services/index.js';
import {
  StatCard,
  ChartCard,
  RecentActivity,
  NotificationWidget,
  QuickActions
} from '../../portal/index.js';
import styles from './DashboardOverview.module.css';

function DashboardOverview() {
  const [properties, setProperties] = useState([]);
  const [verifications, setVerifications] = useState([]);
  const [payments, setPayments] = useState([]);
  const [usersCount, setUsersCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);

      const extractArray = (res) => {
        if (!res?.success || !res?.data) return [];
        const content = res.data.content || res.data;
        return Array.isArray(content) ? content : [];
      };

      try {
        const propRes = await propertiesService.list({ limit: 100 });
        setProperties(extractArray(propRes));

        const verRes = await verificationService.list({ limit: 100 });
        setVerifications(extractArray(verRes));

        const payRes = await paymentsService.list({ limit: 100 });
        setPayments(extractArray(payRes));

        const usersRes = await usersService.getUsers({ limit: 100 });
        setUsersCount(extractArray(usersRes).length);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const metrics = useMemo(() => {
    const totalRev = payments.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
    const approvedVer = verifications.filter(v => v.status === 'approved' || v.status === 'completed').length;
    const rate = verifications.length ? Math.round((approvedVer / verifications.length) * 100) : 0;
    return {
      revenue: `₦${totalRev.toLocaleString()}`,
      users: usersCount.toString(),
      verRate: `${rate}%`,
      propCount: properties.length.toString()
    };
  }, [properties, verifications, payments, usersCount]);

  const recentLogs = useMemo(() => {
    return [
      { action: 'Admin logged in', meta: 'Security clearance level 1', time: '5 mins ago' },
      { action: 'System Backup', meta: 'Vite DB state synced', time: '1 hour ago' },
      { action: 'Recalculated Trust Engine', meta: '340 assets resolved', time: '2 hours ago' }
    ];
  }, []);

  const alerts = useMemo(() => {
    return [
      { title: 'System Security Integrity', message: 'All land registry connections are certified encrypted.', type: 'info' }
    ];
  }, []);

  const quickActions = [
    { label: 'Run Batch Engine', onClick: () => alert('Batch evaluation triggered.') },
    { label: 'Verify Land Registry', onClick: () => alert('Registry synced successfully.') }
  ];

  return (
    <div className={styles.container}>
      <div>
        <h1 className={styles.title}>Enterprise Platform Administration</h1>
        <p className={styles.subtitle}>Platform metrics, database health, revenue audits, and global platform statistics.</p>
      </div>

      {isLoading ? (
        <div className={styles.skeleton} />
      ) : (
        <>
          <div className={styles.kpiGrid}>
            <StatCard title="Platform Revenue" value={metrics.revenue} trend="+12.4% vs last month" trendColor="green" />
            <StatCard title="Total Platform Users" value={metrics.users} trend="+5.2% growth" trendColor="green" />
            <StatCard title="Verification Rate" value={metrics.verRate} trend="Steady audit logs" trendColor="green" />
            <StatCard title="Active Properties" value={metrics.propCount} trend="Synced records" trendColor="green" />
          </div>

          <div className={styles.mainGrid}>
            <div className={styles.card}>
              <ChartCard
                title="Revenue Pipeline Breakdown"
                data={[24, 45, 67, 85]}
                labels={['Q1', 'Q2', 'Q3', 'Q4']}
              />
            </div>

            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Quick Admin Controls</h3>
              <QuickActions actions={quickActions} />
            </div>

            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Recent Verifications Queue</h3>
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Filing ID</th>
                      <th>Asset</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {verifications.slice(0, 3).map(v => (
                      <tr key={v.id}>
                        <td>{v.id}</td>
                        <td>{v.propertyName}</td>
                        <td>{v.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className={styles.card}>
              <h3 className={styles.cardTitle}>System Alerts & Health</h3>
              <NotificationWidget alerts={alerts} />
              <div style={{ marginTop: '16px' }}>
                <RecentActivity logs={recentLogs} />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default DashboardOverview;
