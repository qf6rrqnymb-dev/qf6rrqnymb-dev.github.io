import { Navigate, Route, Routes } from 'react-router-dom';
import { SubscriptionsPage } from './pages/SubscriptionsPage';
import { BudgetPage } from './pages/BudgetPage';
import { TransfersPage } from './pages/TransfersPage';
import { AppShell } from './components/layout/AppShell';

// Single-user app, no login (see PLAN.md decision log) — every visitor to this
// URL sees/edits the same data directly, no session/auth gate.
function App() {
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
