import { useState } from 'react';
import { authService } from '../services/api';
import { Bell, Lock, Globe, Database } from 'lucide-react';

export default function Settings() {
  const user = authService.getCurrentUser();
  const [saved, setSaved] = useState(false);

  const showSaved = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="text-muted" style={{ marginTop: '0.25rem', fontSize: '0.9rem' }}>
            Configure your DSIMS workspace preferences.
          </p>
        </div>
        {saved && (
          <span style={{ background: '#D1FAE5', color: '#065F46', padding: '0.375rem 0.875rem', borderRadius: '6px', fontSize: '0.875rem', fontWeight: '500' }}>
            ✓ Settings saved
          </span>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        <div>
          {/* Profile Section */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Globe size={16} /> Profile
              </div>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Display Name</label>
                <input type="text" className="form-control" defaultValue={user?.name || ''} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Email Address</label>
                <input type="email" className="form-control" defaultValue={user?.email || ''} disabled style={{ background: '#F9FAFB', cursor: 'not-allowed' }} />
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Email cannot be changed. Contact an admin if needed.</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <button className="btn btn-primary" onClick={showSaved}>Save Profile</button>
              </div>
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Bell size={16} /> Notifications
              </div>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {[
                { label: 'New incident assigned to me', default: true },
                { label: 'Status changes on my incidents', default: true },
                { label: 'New comments on my incidents', default: true },
                { label: 'Critical incidents (all users)', default: false },
                { label: 'System audit notifications', default: false },
              ].map(({ label, default: def }) => (
                <label key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                  <span style={{ fontSize: '0.875rem' }}>{label}</span>
                  <input type="checkbox" defaultChecked={def} style={{ width: '16px', height: '16px', accentColor: 'var(--primary)' }} />
                </label>
              ))}
              <div style={{ textAlign: 'right', marginTop: '0.5rem' }}>
                <button className="btn btn-primary" onClick={showSaved}>Save Preferences</button>
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Lock size={16} /> Security
              </div>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Current Password</label>
                <input type="password" className="form-control" placeholder="••••••••" />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">New Password</label>
                <input type="password" className="form-control" placeholder="••••••••" />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Confirm New Password</label>
                <input type="password" className="form-control" placeholder="••••••••" />
              </div>
              <div style={{ textAlign: 'right' }}>
                <button className="btn btn-secondary" onClick={showSaved}>Change Password</button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side Info */}
        <div>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Database size={16} /> System Info
              </div>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {[
                { label: 'Application', value: 'DSIMS v1.0' },
                { label: 'Runtime', value: 'Node.js + Express' },
                { label: 'Database', value: 'SQLite (Dev)' },
                { label: 'Auth', value: 'JWT (24h expiry)' },
                { label: 'Your Role', value: user?.role || 'Unknown' },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                  <span className="text-muted">{label}</span>
                  <span className="font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-header">Current Session</div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '1.1rem' }}>
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div>
                  <div className="font-semibold">{user?.name}</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{user?.email}</div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span className="text-muted">Role</span>
                <span className="font-medium" style={{ color: 'var(--primary)' }}>{user?.role}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
