import { useState, useEffect } from 'react';
import { incidentService } from '../services/api';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';

const SEVERITY_COLORS = {
  CRITICAL: '#DC2626',
  HIGH: '#EA580C',
  MEDIUM: '#CA8A04',
  LOW: '#16A34A',
};

const STATUS_COLORS = {
  OPEN: '#991B1B',
  TRIAGED: '#92400E',
  IN_PROGRESS: '#1E40AF',
  CONTAINED: '#3730A3',
  RESOLVED: '#065F46',
  CLOSED: '#374151',
};

export default function Reports() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const data = await incidentService.getIncidents({ limit: 1000 });
      setIncidents(data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Compute distributions
  const severityDist = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(s => ({
    name: s,
    value: incidents.filter(i => i.severity === s).length,
    color: SEVERITY_COLORS[s],
  }));

  const statusDist = ['OPEN', 'TRIAGED', 'IN_PROGRESS', 'CONTAINED', 'RESOLVED', 'CLOSED'].map(s => ({
    name: s.replace('_', ' '),
    value: incidents.filter(i => i.status === s).length,
    color: STATUS_COLORS[s],
  }));

  const categoryDist = [...new Set(incidents.map(i => i.category))].map(cat => ({
    name: cat.replace(/_/g, ' '),
    count: incidents.filter(i => i.category === cat).length,
  })).sort((a, b) => b.count - a.count);

  const sourceDist = [...new Set(incidents.map(i => i.source))].map(src => ({
    name: src,
    count: incidents.filter(i => i.source === src).length,
  })).sort((a, b) => b.count - a.count);

  const total = incidents.length;
  const open = incidents.filter(i => ['OPEN', 'TRIAGED', 'IN_PROGRESS', 'CONTAINED'].includes(i.status)).length;
  const resolved = incidents.filter(i => ['RESOLVED', 'CLOSED'].includes(i.status)).length;
  const critical = incidents.filter(i => i.severity === 'CRITICAL').length;

  if (loading) return <div className="text-center text-muted" style={{ padding: '4rem' }}>Generating reports...</div>;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports & Analytics</h1>
          <p className="text-muted" style={{ marginTop: '0.25rem', fontSize: '0.9rem' }}>
            Summary statistics and visual breakdown of all security incidents.
          </p>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="metrics-grid" style={{ marginBottom: '2rem' }}>
        <div className="metric-card">
          <span className="metric-title">Total Incidents</span>
          <span className="metric-value">{total}</span>
        </div>
        <div className="metric-card">
          <span className="metric-title">Active</span>
          <span className="metric-value text-primary">{open}</span>
        </div>
        <div className="metric-card">
          <span className="metric-title">Resolved/Closed</span>
          <span className="metric-value" style={{ color: 'var(--success)' }}>{resolved}</span>
        </div>
        <div className="metric-card">
          <span className="metric-title">Critical</span>
          <span className="metric-value" style={{ color: 'var(--danger)' }}>{critical}</span>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="card">
          <div className="card-header">Severity Distribution</div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={severityDist} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {severityDist.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">Status Distribution</div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={statusDist} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {statusDist.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <div className="card-header">Incidents by Category</div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={categoryDist} layout="vertical" margin={{ top: 5, right: 20, left: 80, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={80} />
                <Tooltip />
                <Bar dataKey="count" fill="var(--primary)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">Incidents by Source</div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={sourceDist} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {sourceDist.map((entry, idx) => {
                    const colors = ['#F97316', '#3B82F6', '#10B981', '#8B5CF6', '#F59E0B'];
                    return <Cell key={entry.name} fill={colors[idx % colors.length]} />;
                  })}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </>
  );
}
