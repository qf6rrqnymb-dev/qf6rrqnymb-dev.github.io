import { useEffect } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { LoginPage } from './pages/LoginPage';
import { SubscriptionsPage } from './pages/SubscriptionsPage';
import { BudgetPage } from './pages/BudgetPage';
import { TransfersPage } from './pages/TransfersPage';
import { AppShell } from './components/layout/AppShell';

function App() {
  const { session, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // After PKCE exchanges `?code=...` for a session, the query string is dead
    // weight — strip it so the address bar (and any copy-paste/share) is clean.
    // PLAN.md §0.5: "หลัง exchange สำเร็จ ให้ล้าง ?code= ออกจาก URL".
    if (session && window.location.search.includes('code=')) {
      const url = new URL(window.location.href);
      url.search = '';
      window.history.replaceState({}, '', url.toString());
      navigate('/subscriptions', { replace: true });
    }
  }, [session, navigate]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-paper">
        <p className="text-ink-tertiary">กำลังโหลด...</p>
      </div>
    );
  }

  if (!session) {
    return <LoginPage />;
  }

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Navigate to="/subscriptions" replace />} />
        <Route path="/subscriptions" element={<SubscriptionsPage />} />
        <Route path="/budget" element={<BudgetPage />} />
        <Route path="/transfers" element={<TransfersPage />} />
      </Routes>
    </AppShell>
  );
}

export default App;
