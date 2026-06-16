import React, { useState, useEffect } from 'react';
import { auditService } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Timeline() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { fetchLogs(); }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const data = await auditService.getLogs({ limit: 200 });
      setLogs(data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Group logs by date
  const grouped = logs.reduce((acc, log) => {
    const date = new Date(log.timestamp).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    if (!acc[date]) acc[date] = [];
    acc[date].push(log);
    return acc;
  }, {});

  const actionColors = {
    INCIDENT_CREATED: '#10B981',
    STATUS_CHANGED: '#3B82F6',
    COMMENT_ADDED: '#8B5CF6',
    ASSIGNMENT_CHANGED: '#F59E0B',
    SEVERITY_UPDATED: '#EF4444',
    SYSTEM_TRIAGE: '#6B7280',
    INCIDENT_DELETED: '#DC2626',
    DEFAULT: '#9CA3AF',
  };

  const getColor = (action) => actionColors[action] || actionColors.DEFAULT;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Global Timeline</h1>
          <p className="text-muted" style={{ marginTop: '0.25rem', fontSize: '0.9rem' }}>
            Chronological feed of all system activity across all incidents.
          </p>
        </div>
        <span className="text-muted font-medium" style={{ fontSize: '0.875rem' }}>{logs.length} events</span>
      </div>

      {loading ? (
        <div className="text-center text-muted" style={{ padding: '4rem' }}>Loading timeline...</div>
      ) : (
        <div style={{ position: 'relative', paddingLeft: '2rem' }}>
          {/* Vertical line */}
          <div style={{ position: 'absolute', left: '7px', top: '0', bottom: '0', width: '2px', background: 'var(--border)' }} />

          {Object.entries(grouped).map(([date, dateLogs]) => (
            <div key={date}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', marginTop: '2rem' }}>
                <div style={{ position: 'absolute', left: '0', width: '16px', height: '16px', borderRadius: '50%', background: 'var(--bg-body)', border: '2px solid var(--border)' }} />
                <span style={{ background: '#F3F4F6', border: '1px solid var(--border)', borderRadius: '9999px', padding: '0.25rem 0.875rem', fontSize: '0.8125rem', fontWeight: '600', color: 'var(--text-muted)', marginLeft: '1rem' }}>
                  {date}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
                {dateLogs.map(log => (
                  <div key={log.id} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                    <div style={{ position: 'absolute', left: '3px', width: '10px', height: '10px', borderRadius: '50%', background: getColor(log.action), marginTop: '5px' }} />
                    <div className="card" style={{ flex: 1, padding: '0.875rem 1.25rem', cursor: log.incidentId ? 'pointer' : 'default' }}
                      onClick={() => log.incidentId && navigate(`/incidents/${log.incidentId}`)}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div>
                          <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: getColor(log.action), marginRight: '0.5rem', verticalAlign: 'middle' }} />
                          <span className="font-medium" style={{ fontSize: '0.875rem' }}>{log.action.replace(/_/g, ' ')}</span>
                          {log.incident?.title && (
                            <span className="text-muted" style={{ fontSize: '0.8125rem', marginLeft: '0.5rem' }}>
                              on <span style={{ color: 'var(--primary)' }}>{log.incident.title}</span>
                            </span>
                          )}
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                            {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {log.user?.name && (
                            <div style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '500' }}>
                              {log.user.name}
                            </div>
                          )}
                        </div>
                      </div>
                      {(log.note || (log.oldValue && log.newValue)) && (
                        <div style={{ marginTop: '0.5rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                          {log.note && <p>{log.note}</p>}
                          {log.oldValue && log.newValue && (
                            <span style={{ display: 'inline-flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                              <span style={{ textDecoration: 'line-through', color: 'var(--danger)' }}>{log.oldValue}</span>
                              <span>→</span>
                              <span style={{ color: 'var(--success)', fontWeight: '500' }}>{log.newValue}</span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
