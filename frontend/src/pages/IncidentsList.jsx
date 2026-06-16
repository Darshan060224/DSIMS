import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { incidentService } from '../services/api';
import { AlertOctagon, Search } from 'lucide-react';

export default function IncidentsList() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      const data = await incidentService.getIncidents({ limit: 100 });
      setIncidents(data.data || []);
    } catch (err) {
      console.error('Failed to fetch incidents', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">All Incidents</h1>
        <button className="btn btn-primary" onClick={() => navigate('/incidents/new')}>
          Create Incident
        </button>
      </div>

      <div className="card">
        <div className="card-header" style={{ padding: '1rem 1.5rem', display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border)' }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
            <Search size={16} className="text-muted" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
            <input type="text" className="form-control" placeholder="Search incidents..." style={{ paddingLeft: '2.5rem' }} />
          </div>
          <select className="form-control" style={{ width: 'auto' }}>
            <option>All Severities</option>
            <option>Critical</option>
            <option>High</option>
          </select>
          <select className="form-control" style={{ width: 'auto' }}>
            <option>All Statuses</option>
            <option>Open</option>
            <option>In Progress</option>
          </select>
        </div>

        {loading ? (
          <div className="text-center text-muted" style={{ padding: '4rem' }}>Loading incidents...</div>
        ) : incidents.length === 0 ? (
          <div className="text-center" style={{ padding: '4rem' }}>
            <AlertOctagon size={48} className="text-muted mx-auto mb-4" />
            <h3>No Incidents Found</h3>
            <p className="text-muted mt-2">There are no incidents matching your criteria.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Assigned</th>
                  <th>Created At</th>
                </tr>
              </thead>
              <tbody>
                {incidents.map((incident) => (
                  <tr 
                    key={incident.id} 
                    onClick={() => navigate(`/incidents/${incident.id}`)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className="text-muted font-medium">{incident.incidentNumber}</td>
                    <td className="font-medium">{incident.title}</td>
                    <td className="text-muted">{incident.category}</td>
                    <td>
                      <span className={`badge badge-${incident.severity.toLowerCase()}`}>
                        {incident.severity}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${incident.status.toLowerCase()}`}>
                        {incident.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="text-muted">{incident.assignedTo?.name || 'Unassigned'}</td>
                    <td className="text-muted">
                      {new Date(incident.createdAt).toLocaleDateString()}
                    </td>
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
