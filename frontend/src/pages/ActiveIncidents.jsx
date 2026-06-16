import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { incidentService } from '../services/api';
import { Activity, Search } from 'lucide-react';

export default function ActiveIncidents() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchIncidents();
  }, [severityFilter]);

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      const data = await incidentService.getIncidents({ limit: 200, severity: severityFilter || undefined });
      const active = (data.data || []).filter(i =>
        ['OPEN', 'TRIAGED', 'IN_PROGRESS', 'CONTAINED'].includes(i.status)
      );
      setIncidents(active);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = incidents.filter(i =>
    !search || i.title.toLowerCase().includes(search.toLowerCase()) || i.incidentNumber?.toLowerCase().includes(search.toLowerCase())
  );

  const counts = {
    OPEN: incidents.filter(i => i.status === 'OPEN').length,
    TRIAGED: incidents.filter(i => i.status === 'TRIAGED').length,
    IN_PROGRESS: incidents.filter(i => i.status === 'IN_PROGRESS').length,
    CONTAINED: incidents.filter(i => i.status === 'CONTAINED').length,
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Active Incidents</h1>
          <p className="text-muted" style={{ marginTop: '0.25rem', fontSize: '0.9rem' }}>
            All incidents currently requiring attention or investigation.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/incidents/new')}>
          Create Incident
        </button>
      </div>

      {/* Status Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Open', key: 'OPEN', color: '#991B1B', bg: '#FEE2E2' },
          { label: 'Triaged', key: 'TRIAGED', color: '#92400E', bg: '#FEF3C7' },
          { label: 'In Progress', key: 'IN_PROGRESS', color: '#1E40AF', bg: '#DBEAFE' },
          { label: 'Contained', key: 'CONTAINED', color: '#3730A3', bg: '#E0E7FF' },
        ].map(({ label, key, color, bg }) => (
          <div key={key} className="metric-card" style={{ borderTop: `3px solid ${color}` }}>
            <span className="metric-title">{label}</span>
            <span className="metric-value" style={{ color }}>{counts[key]}</span>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flex: 1 }}>
            <div style={{ position: 'relative', maxWidth: '380px', flex: 1 }}>
              <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="form-control"
                placeholder="Search incidents..."
                style={{ paddingLeft: '2.25rem' }}
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <select className="form-control" style={{ width: 'auto' }} value={severityFilter} onChange={e => setSeverityFilter(e.target.value)}>
              <option value="">All Severities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>
          <span className="text-muted font-medium" style={{ fontSize: '0.875rem', whiteSpace: 'nowrap' }}>
            {filtered.length} incidents
          </span>
        </div>

        {loading ? (
          <div className="text-center text-muted" style={{ padding: '4rem' }}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center" style={{ padding: '4rem' }}>
            <Activity size={40} style={{ color: 'var(--text-muted)', margin: '0 auto 1rem' }} />
            <p className="text-muted">No active incidents found.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>ID</th><th>Title</th><th>Category</th><th>Severity</th><th>Status</th><th>Assigned</th><th>Created</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(inc => (
                  <tr key={inc.id} onClick={() => navigate(`/incidents/${inc.id}`)} style={{ cursor: 'pointer' }}>
                    <td className="text-muted font-medium">{inc.incidentNumber}</td>
                    <td className="font-medium">{inc.title}</td>
                    <td className="text-muted">{inc.category}</td>
                    <td><span className={`badge badge-${inc.severity.toLowerCase()}`}>{inc.severity}</span></td>
                    <td><span className={`badge badge-${inc.status.toLowerCase()}`}>{inc.status.replace('_', ' ')}</span></td>
                    <td className="text-muted">{inc.assignedTo?.name || 'Unassigned'}</td>
                    <td className="text-muted">{new Date(inc.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
