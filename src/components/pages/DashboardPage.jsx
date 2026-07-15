import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { ROLE_HOME } from '../../constants/index.js';

function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user?.role) {
      let target = ROLE_HOME[user.role] || '/';
      
      if (user.role === 'PROPERTY_OWNER') {
        if (!user.profileType || user.profileType === 'NONE') target = '/onboarding';
        else if (user.profileType === 'BUYER') target = '/buyer';
        else if (user.profileType === 'SELLER') target = '/seller';
        else {
          const lastWorkspace = localStorage.getItem('lastWorkspace');
          target = lastWorkspace || '/buyer';
        }
      }
      
      navigate(target, { replace: true });
    } else {
      navigate('/login', { replace: true });
    }
  }, [user, navigate]);

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      backgroundColor: 'var(--color-bg, #f8fafc)'
    }}>
      <div style={{
        width: 32,
        height: 32,
        border: '3px solid #cbd5e1',
        borderTopColor: 'var(--color-primary, #14532d)',
        borderRadius: '50%',
        animation: 'spin 0.7s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export default DashboardPage;
