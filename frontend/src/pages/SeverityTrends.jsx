import { useState, useEffect } from 'react';
import { incidentService } from '../services/api';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar, Cell, RadarChart, PolarGrid, PolarAngleAxis, Radar
} from 'recharts';

const SEVERITY_COLORS = {
  CRITICAL: '#DC2626',
  HIGH: '#EA580C',
  MEDIUM: '#CA8A04',
  LOW: '#16A34A',
};

export default function SeverityTrends() {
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

  // Group by creation date (day)
  const byDay = incidents.reduce((acc, inc) => {
    const day = new Date(inc.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    if (!acc[day]) acc[day] = { day, CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0, total: 0 };
    acc[day][inc.severity]++;
    acc[day].total++;
    return acc;
  }, {});
  const trendData = Object.values(byDay).slice(-14);

  // Severity summary
  const severitySummary = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(s => ({
    severity: s,
    count: incidents.filter(i => i.severity === s).length,
    pct: incidents.length ? ((incidents.filter(i => i.severity === s).length / incidents.length) * 100).toFixed(1) : 0,
    color: SEVERITY_COLORS[s],
  }));

  // Category vs Severity radar
  const radarCategories = ['MALWARE', 'PHISHING', 'DATA_BREACH', 'UNAUTHORIZED_ACCESS', 'DOS_ATTACK', 'RANSOMWARE', 'API_ABUSE', 'INSIDER_THREAT'];
  const radarData = radarCategories.map(cat => ({
    category: cat.replace(/_/g, ' '),
    CRITICAL: incidents.filter(i => i.category === cat && i.severity === 'CRITICAL').length,
    HIGH: incidents.filter(i => i.category === cat && i.severity === 'HIGH').length,
  }));

  if (loading) return <div className="text-center text-muted" style={{ padding: '4rem' }}>Loading trends...</div>;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Severity Trends</h1>
          <p className="text-muted" style={{ marginTop: '0.25rem', fontSize: '0.9rem' }}>
            Track how severity levels evolve across incidents over time.
          </p>
        </div>
      </div>

      {/* Severity KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        {severitySummary.map(({ severity, count, pct, color }) => (
          <div key={severity} className="metric-card" style={{ borderTop: `3px solid ${color}` }}>
            <span className="metric-title">{severity}</span>
            <span className="metric-value" style={{ color }}>{count}</span>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{pct}% of total</span>
          </div>
        ))}
      </div>

      {/* Severity Over Time */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">Severity Distribution Over Time</div>
        <div className="card-body">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={trendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(s => (
                  <linearGradient key={s} id={`grad${s}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={SEVERITY_COLORS[s]} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={SEVERITY_COLORS[s]} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(s => (
                <Area key={s} type="monotone" dataKey={s} stroke={SEVERITY_COLORS[s]} fill={`url(#grad${s})`} strokeWidth={2} />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Severity per Category */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <div className="card-header">Critical + High by Category</div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={radarData} layout="vertical" margin={{ top: 5, right: 20, left: 90, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="category" tick={{ fontSize: 10 }} width={90} />
                <Tooltip />
                <Legend />
                <Bar dataKey="CRITICAL" stackId="a" fill={SEVERITY_COLORS.CRITICAL} radius={[0, 0, 0, 0]} />
                <Bar dataKey="HIGH" stackId="a" fill={SEVERITY_COLORS.HIGH} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">Severity Breakdown per Category</div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData.slice(0, 7)} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                <PolarGrid stroke="#E5E7EB" />
                <PolarAngleAxis dataKey="category" tick={{ fontSize: 10 }} />
                <Radar name="Critical" dataKey="CRITICAL" stroke={SEVERITY_COLORS.CRITICAL} fill={SEVERITY_COLORS.CRITICAL} fillOpacity={0.3} />
                <Radar name="High" dataKey="HIGH" stroke={SEVERITY_COLORS.HIGH} fill={SEVERITY_COLORS.HIGH} fillOpacity={0.2} />
                <Tooltip />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </>
  );
}
