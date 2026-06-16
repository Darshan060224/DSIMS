import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { LogOut } from 'lucide-react';
import { authService } from '../services/api';

export default function Layout({ setAuth }) {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();

  const handleLogout = () => {
    authService.logout();
    setAuth(false);
    navigate('/login');
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <span className="text-muted font-medium">{user?.name || 'Admin User'}</span>
            <button className="btn btn-secondary" onClick={handleLogout} style={{ padding: '0.4rem 0.75rem' }}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        </header>
        <main className="page-container">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
