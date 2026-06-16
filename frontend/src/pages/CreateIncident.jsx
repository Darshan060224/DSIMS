import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { incidentService } from '../services/api';
import { AlertTriangle } from 'lucide-react';

const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const CATEGORIES = ['MALWARE', 'PHISHING', 'DATA_BREACH', 'UNAUTHORIZED_ACCESS', 'DOS_ATTACK', 'INSIDER_THREAT', 'RANSOMWARE', 'PRIVILEGE_ESCALATION', 'SUSPICIOUS_LOGIN', 'API_ABUSE'];
const SOURCES = ['SIEM', 'Firewall', 'WAF', 'EDR', 'Email Gateway', 'Endpoint', 'Manual'];

export default function CreateIncident() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    severity: 'MEDIUM',
    category: 'MALWARE',
    source: 'SIEM',
    status: 'OPEN',
  });

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError('Title is required.'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await incidentService.createIncident(form);
      navigate(`/incidents/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create incident. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Create Incident</h1>
          <p className="text-muted" style={{ marginTop: '0.25rem', fontSize: '0.9rem' }}>
            Report a new security incident for tracking and investigation.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <form onSubmit={handleSubmit}>
          <div className="card">
            <div className="card-header">Incident Details</div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {error && (
                <div style={{ background: '#FEE2E2', border: '1px solid #FECACA', borderRadius: '6px', padding: '0.75rem 1rem', display: 'flex', gap: '0.5rem', color: '#991B1B', fontSize: '0.875rem' }}>
                  <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
                  {error}
                </div>
              )}

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Title *</label>
                <input
                  type="text"
                  name="title"
                  className="form-control"
                  placeholder="e.g. Suspicious Login from Unknown IP"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Description</label>
                <textarea
                  name="description"
                  className="form-control"
                  rows="5"
                  placeholder="Describe what was observed, affected systems, potential impact..."
                  value={form.description}
                  onChange={handleChange}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Severity</label>
                  <select name="severity" className="form-control" value={form.severity} onChange={handleChange}>
                    {SEVERITIES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Initial Status</label>
                  <select name="status" className="form-control" value={form.status} onChange={handleChange}>
                    <option value="OPEN">OPEN</option>
                    <option value="TRIAGED">TRIAGED</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Category</label>
                  <select name="category" className="form-control" value={form.category} onChange={handleChange}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Source</label>
                  <select name="source" className="form-control" value={form.source} onChange={handleChange}>
                    {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/incidents')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Incident'}
            </button>
          </div>
        </form>

        {/* Sidebar Helper */}
        <div>
          <div className="card mb-4">
            <div className="card-header">Severity Guide</div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { level: 'CRITICAL', desc: 'Immediate threat, data breach in progress, ransomware active.', color: '#DC2626' },
                { level: 'HIGH', desc: 'Significant risk, potential compromise, urgent investigation needed.', color: '#EA580C' },
                { level: 'MEDIUM', desc: 'Moderate risk, suspicious activity, may require investigation.', color: '#CA8A04' },
                { level: 'LOW', desc: 'Minor risk, informational, low likelihood of impact.', color: '#16A34A' },
              ].map(({ level, desc, color }) => (
                <div key={level} style={{ display: 'flex', gap: '0.75rem' }}>
                  <span className={`badge badge-${level.toLowerCase()}`} style={{ flexShrink: 0 }}>{level}</span>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{desc}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-header">Smart Recovery</div>
            <div className="card-body">
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                DSIMS will automatically fill in any missing required fields with safe defaults and flag the incident for review. You can always update the details later.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
