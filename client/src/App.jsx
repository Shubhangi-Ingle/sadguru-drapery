import { useState } from 'react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Billing from './pages/Billing';
import History from './pages/History';
import Sidebar from './components/Sidebar';

function App() {
  const [loggedIn, setLoggedIn] = useState(!!sessionStorage.getItem('token'));
  const [page, setPage] = useState('dashboard');

  if (!loggedIn) {
    return <Login onLoginSuccess={() => setLoggedIn(true)} />;
  }

  const logout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('username');
    setLoggedIn(false);
  };

  return (
    <div className="sd-app-shell">
      <Sidebar page={page} setPage={setPage} onLogout={logout} />
      <div className="sd-app-content">
        {page === 'dashboard' && <Dashboard goTo={setPage} />}
        {page === 'billing' && <Billing />}
        {page === 'inventory' && <Inventory />}
        {page === 'history' && <History />}
      </div>
    </div>
  );
}

export default App;