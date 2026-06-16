import { Shield } from 'lucide-react';

const roles = [
  {
    name: 'ADMIN',
    color: '#DC2626',
    bg: '#FEF2F2',
    description: 'Full system access. Can manage users, roles, settings, create and delete incidents, and view all audit logs.',
    permissions: ['Manage Users', 'Manage Roles', 'Create Incidents', 'Delete Incidents', 'View All Audit Logs', 'System Settings', 'View Reports'],
  },
  {
    name: 'MANAGER',
    color: '#7C3AED',
    bg: '#F5F3FF',
    description: 'Operational oversight. Can view and update all incidents, assign analysts, and access reporting dashboards.',
    permissions: ['View All Incidents', 'Update Any Incident', 'Assign Analysts', 'View Audit Logs', 'View Reports', 'Create Incidents'],
  },
  {
    name: 'ANALYST',
    color: '#1D4ED8',
    bg: '#EFF6FF',
    description: 'Day-to-day investigation. Can manage assigned incidents, add comments, and update status on their cases.',
    permissions: ['View Assigned Incidents', 'Update Assigned Incidents', 'Add Comments', 'Update Status', 'Create Incidents', 'View Timeline'],
  },
  {
    name: 'VIEWER',
    color: '#374151',
    bg: '#F9FAFB',
    description: 'Read-only access. Can view incidents and timelines but cannot make any modifications.',
    permissions: ['View Incidents', 'View Timeline', 'View Comments'],
  },
];

export default function Roles() {
  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Role Management</h1>
          <p className="text-muted" style={{ marginTop: '0.25rem', fontSize: '0.9rem' }}>
            Overview of system roles and their permissions within DSIMS.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {roles.map(role => (
          <div key={role.name} className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: role.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Shield size={18} style={{ color: role.color }} />
                </div>
                <div>
                  <span className="font-semibold" style={{ color: role.color }}>{role.name}</span>
                </div>
              </div>
            </div>
            <div className="card-body">
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '1.25rem' }}>
                {role.description}
              </p>
              <div style={{ fontSize: '0.8125rem', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Permissions
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {role.permissions.map(perm => (
                  <span key={perm} style={{ padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '500', background: role.bg, color: role.color, border: `1px solid ${role.color}30` }}>
                    ✓ {perm}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="card-header">Permission Matrix</div>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Permission</th>
                {roles.map(r => <th key={r.name} style={{ color: r.color }}>{r.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {[
                'View Incidents', 'Create Incidents', 'Update Any Incident', 'Delete Incidents',
                'Add Comments', 'View Audit Logs', 'View Reports', 'Manage Users', 'System Settings',
              ].map(perm => (
                <tr key={perm}>
                  <td className="font-medium">{perm}</td>
                  {roles.map(role => (
                    <td key={role.name} style={{ textAlign: 'center' }}>
                      {role.permissions.some(p => p.toLowerCase().includes(perm.toLowerCase().split(' ')[0])) ? (
                        <span style={{ color: 'var(--success)', fontSize: '1.1rem' }}>✓</span>
                      ) : (
                        <span style={{ color: 'var(--border)', fontSize: '1.1rem' }}>—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
