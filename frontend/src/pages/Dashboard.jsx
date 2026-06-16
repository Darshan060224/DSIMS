import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { incidentService, auditService } from '../services/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState({ total: 0, open: 0, critical: 0, resolved: 0 });
  const [recentIncidents, setRecentIncidents] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch Metrics
      const mData = await incidentService.getMetrics();
      setMetrics(mData.data);

      // Fetch Recent Incidents
      const incData = await incidentService.getIncidents({ limit: 5 });
      setRecentIncidents(incData.data || []);

      // Fetch Recent Activity
      const actData = await auditService.getLogs({ limit: 5 });
      setRecentActivity(actData.data || []);
      
    } catch (err) {
      console.error('Failed to fetch dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center text-muted mt-4">Loading dashboard...</div>;

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <span className="metric-title">Total Incidents</span>
          <span className="metric-value">{metrics.total}</span>
        </div>
        <div className="metric-card">
          <span className="metric-title">Open</span>
          <span className="metric-value text-primary">{metrics.open}</span>
        </div>
        <div className="metric-card">
          <span className="metric-title">Critical</span>
          <span className="metric-value" style={{ color: 'var(--danger)' }}>{metrics.critical}</span>
        </div>
        <div className="metric-card">
          <span className="metric-title">Resolved</span>
          <span className="metric-value" style={{ color: 'var(--success)' }}>{metrics.resolved}</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Recent Incidents */}
        <div className="card">
          <div className="card-header">
            <span>Recent Incidents</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Assigned</th>
                </tr>
              </thead>
              <tbody>
                {recentIncidents.map(inc => (
                  <tr key={inc.id} onClick={() => navigate(`/incidents/${inc.id}`)} style={{ cursor: 'pointer' }}>
                    <td className="text-muted font-medium">{inc.incidentNumber}</td>
                    <td className="font-medium">{inc.title}</td>
                    <td>
                      <span className={`badge badge-${inc.severity.toLowerCase()}`}>{inc.severity}</span>
                    </td>
                    <td>
                      <span className={`badge badge-${inc.status.toLowerCase()}`}>{inc.status.replace('_', ' ')}</span>
                    </td>
                    <td className="text-muted">{inc.assignedTo?.name || 'Unassigned'}</td>
                  </tr>
                ))}
                {recentIncidents.length === 0 && (
                  <tr>
                    <td colSpan="4" className="text-center text-muted">No recent incidents</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="card-header">
            <span>Recent Activity</span>
          </div>
          <div className="card-body" style={{ padding: '0' }}>
            {recentActivity.length === 0 ? (
              <div className="text-center text-muted" style={{ padding: '1.5rem' }}>No activity</div>
            ) : (
              <ul style={{ listStyle: 'none' }}>
                {recentActivity.map((log) => (
                  <li key={log.id} style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span className="font-medium" style={{ fontSize: '0.875rem' }}>
                        {log.action.replace(/_/g, ' ')}
                      </span>
                      <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.8125rem' }}>
                      by {log.user?.name || 'System'}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
