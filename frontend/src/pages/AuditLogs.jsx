import React, { useState, useEffect } from 'react';
import { auditService } from '../services/api';
import { List, ChevronRight, ChevronDown } from 'lucide-react';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedLog, setExpandedLog] = useState(null);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const data = await auditService.getLogs({ limit: 100 });
      setLogs(data.data || []);
    } catch (err) {
      console.error('Failed to fetch audit logs', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (id) => {
    if (expandedLog === id) {
      setExpandedLog(null);
    } else {
      setExpandedLog(id);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Global Audit Logs</h1>
      </div>

      <div className="card">
        <div className="card-header flex items-center gap-2">
          <List size={18} /> System Activity
        </div>
        
        {loading ? (
          <div className="text-center text-muted" style={{ padding: '4rem' }}>Loading audit logs...</div>
        ) : logs.length === 0 ? (
          <div className="text-center text-muted" style={{ padding: '4rem' }}>No audit logs found.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th style={{ width: '40px' }}></th>
                  <th>Date</th>
                  <th>User</th>
                  <th>Action</th>
                  <th>Incident</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <React.Fragment key={log.id}>
                    <tr onClick={() => toggleExpand(log.id)} style={{ cursor: 'pointer' }}>
                      <td className="text-muted">
                        {expandedLog === log.id ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      </td>
                      <td className="text-muted">{new Date(log.timestamp).toLocaleString()}</td>
                      <td className="font-medium">{log.user?.name || 'System'}</td>
                      <td>
                        <span className="badge" style={{ background: '#F3F4F6', color: '#374151' }}>
                          {log.action}
                        </span>
                      </td>
                      <td className="text-muted">
                        {log.incident ? log.incident.title : '-'}
                      </td>
                    </tr>
                    {expandedLog === log.id && (
                      <tr style={{ backgroundColor: '#F9FAFB' }}>
                        <td colSpan="5" style={{ padding: '1.5rem 3rem' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                            <div>
                              <div className="text-muted text-sm mb-2 font-medium">Details</div>
                              {log.note && <p className="mb-4">{log.note}</p>}
                              
                              <div style={{ display: 'flex', gap: '1rem' }}>
                                <div className="text-muted text-sm">Log ID:</div>
                                <div className="font-medium text-sm">{log.id}</div>
                              </div>
                              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                                <div className="text-muted text-sm">Incident ID:</div>
                                <div className="font-medium text-sm">{log.incidentId}</div>
                              </div>
                            </div>
                            
                            {(log.oldValue || log.newValue) && (
                              <div>
                                <div className="text-muted text-sm mb-2 font-medium">State Changes</div>
                                <pre style={{ margin: 0 }}>
{JSON.stringify({
  action: log.action,
  oldValue: log.oldValue ? { value: log.oldValue } : null,
  newValue: log.newValue ? { value: log.newValue } : null
}, null, 2)}
                                </pre>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
