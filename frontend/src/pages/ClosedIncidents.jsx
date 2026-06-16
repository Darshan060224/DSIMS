import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { incidentService } from '../services/api';
import { CheckCircle, Search } from 'lucide-react';

export default function ClosedIncidents() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      const data = await incidentService.getIncidents({ limit: 200 });
      const closed = (data.data || []).filter(i => ['RESOLVED', 'CLOSED'].includes(i.status));
      setIncidents(closed);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = incidents.filter(i =>
    !search || i.title.toLowerCase().includes(search.toLowerCase()) || i.incidentNumber?.toLowerCase().includes(search.toLowerCase())
  );

  const resolved = incidents.filter(i => i.status === 'RESOLVED').length;
  const closed = incidents.filter(i => i.status === 'CLOSED').length;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Closed Incidents</h1>
          <p className="text-muted" style={{ marginTop: '0.25rem', fontSize: '0.9rem' }}>
            All resolved and closed incidents for historical reference.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="metric-card" style={{ borderTop: '3px solid var(--success)' }}>
          <span className="metric-title">Total Closed</span>
          <span className="metric-value">{incidents.length}</span>
        </div>
        <div className="metric-card" style={{ borderTop: '3px solid #10B981' }}>
          <span className="metric-title">Resolved</span>
          <span className="metric-value" style={{ color: 'var(--success)' }}>{resolved}</span>
        </div>
        <div className="metric-card" style={{ borderTop: '3px solid #374151' }}>
          <span className="metric-title">Closed</span>
          <span className="metric-value" style={{ color: '#374151' }}>{closed}</span>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div style={{ position: 'relative', maxWidth: '380px', flex: 1 }}>
            <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-control"
              placeholder="Search closed incidents..."
              style={{ paddingLeft: '2.25rem' }}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <span className="text-muted font-medium" style={{ fontSize: '0.875rem' }}>{filtered.length} incidents</span>
        </div>

        {loading ? (
          <div className="text-center text-muted" style={{ padding: '4rem' }}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center" style={{ padding: '4rem' }}>
            <CheckCircle size={40} style={{ color: 'var(--success)', margin: '0 auto 1rem' }} />
            <p className="text-muted">No closed incidents found.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>ID</th><th>Title</th><th>Category</th><th>Severity</th><th>Status</th><th>Resolved By</th><th>Created</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(inc => (
                  <tr key={inc.id} onClick={() => navigate(`/incidents/${inc.id}`)} style={{ cursor: 'pointer' }}>
                    <td className="text-muted font-medium">{inc.incidentNumber}</td>
                    <td className="font-medium">{inc.title}</td>
                    <td className="text-muted">{inc.category}</td>
                    <td><span className={`badge badge-${inc.severity.toLowerCase()}`}>{inc.severity}</span></td>
                    <td><span className={`badge badge-${inc.status.toLowerCase()}`}>{inc.status}</span></td>
                    <td className="text-muted">{inc.assignedTo?.name || '—'}</td>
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
