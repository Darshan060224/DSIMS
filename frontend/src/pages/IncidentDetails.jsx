import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { incidentService } from '../services/api';
import { Clock, MessageSquare, ShieldAlert } from 'lucide-react';

export default function IncidentDetails() {
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [commentText, setCommentText] = useState('');
  const [addingComment, setAddingComment] = useState(false);

  useEffect(() => {
    fetchIncident();
  }, [id]);

  const fetchIncident = async () => {
    try {
      setLoading(true);
      const data = await incidentService.getIncidentById(id);
      setIncident(data.data);
      setNewStatus(data.data.status);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (newStatus === incident.status) return;
    setUpdating(true);
    try {
      await incidentService.updateStatus(id, newStatus);
      fetchIncident();
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setAddingComment(true);
    try {
      await incidentService.addComment(id, commentText);
      setCommentText('');
      fetchIncident();
    } catch (err) {
      console.error(err);
    } finally {
      setAddingComment(false);
    }
  };

  if (loading) return <div className="text-center text-muted mt-4">Loading...</div>;
  if (!incident) return <div className="text-center text-muted mt-4">Incident not found</div>;

  return (
    <>
      <div className="page-header" style={{ alignItems: 'flex-start' }}>
        <div>
          <div className="text-muted font-medium mb-2">{incident.incidentNumber}</div>
          <h1 className="page-title" style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{incident.title}</h1>
          <div className="flex gap-4 items-center mt-4">
            <span className={`badge badge-${incident.severity.toLowerCase()}`}>Severity: {incident.severity}</span>
            <span className={`badge badge-${incident.status.toLowerCase()}`}>Status: {incident.status.replace('_', ' ')}</span>
            <span className="text-muted text-sm flex items-center gap-2">
              <Clock size={14} /> Reported: {new Date(incident.createdAt).toLocaleString()}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <select 
            className="form-control" 
            value={newStatus} 
            onChange={(e) => setNewStatus(e.target.value)}
          >
            <option value="OPEN">Open</option>
            <option value="TRIAGED">Triaged</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="CONTAINED">Contained</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>
          <button 
            className="btn btn-primary" 
            onClick={handleStatusUpdate}
            disabled={updating || newStatus === incident.status}
          >
            {updating ? 'Updating...' : 'Update Status'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        {/* Left Column: Details & Comments */}
        <div>
          <div className="card mb-4">
            <div className="card-header">Description</div>
            <div className="card-body">
              <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{incident.description}</p>
            </div>
          </div>

          <div className="card mb-4">
            <div className="card-header flex items-center gap-2">
              <MessageSquare size={16} /> Comments
            </div>
            <div className="card-body">
              {incident.comments?.length === 0 ? (
                <div className="text-center text-muted mb-4">No comments yet.</div>
              ) : (
                <div className="timeline" style={{ marginBottom: '2rem' }}>
                  {incident.comments?.map(comment => (
                    <div key={comment.id} className="timeline-item">
                      <div className="timeline-content">
                        <div className="timeline-header">
                          <span className="font-medium">{comment.user?.name || 'User'}</span>
                          <span className="text-muted">{new Date(comment.createdAt).toLocaleString()}</span>
                        </div>
                        <p>{comment.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleAddComment}>
                <textarea
                  className="form-control mb-4"
                  rows="3"
                  placeholder="Add a comment or analysis..."
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                ></textarea>
                <div className="flex justify-between items-center">
                  <span className="text-muted text-sm">Markdown is not currently supported.</span>
                  <button type="submit" className="btn btn-primary" disabled={addingComment || !commentText.trim()}>
                    {addingComment ? 'Posting...' : 'Post Comment'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Right Column: Meta & Audit Logs */}
        <div>
          <div className="card mb-4">
            <div className="card-header">Information</div>
            <div className="card-body">
              <div className="mb-4">
                <div className="text-muted text-sm mb-1">Category</div>
                <div className="font-medium">{incident.category}</div>
              </div>
              <div className="mb-4">
                <div className="text-muted text-sm mb-1">Source</div>
                <div className="font-medium">{incident.source}</div>
              </div>
              <div className="mb-4">
                <div className="text-muted text-sm mb-1">Reported By</div>
                <div className="font-medium">{incident.reportedBy?.name || 'System'}</div>
              </div>
              <div>
                <div className="text-muted text-sm mb-1">Assigned To</div>
                <div className="font-medium">{incident.assignedTo?.name || 'Unassigned'}</div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header flex items-center gap-2">
              <ShieldAlert size={16} /> Audit Logs
            </div>
            <div className="card-body" style={{ padding: '0' }}>
              <ul style={{ listStyle: 'none' }}>
                {incident.auditLogs?.map((log) => (
                  <li key={log.id} style={{ padding: '1rem', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span className="font-medium" style={{ fontSize: '0.875rem' }}>
                        {log.action.replace(/_/g, ' ')}
                      </span>
                      <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    {log.note && <div className="text-muted mt-2" style={{ fontSize: '0.8125rem' }}>{log.note}</div>}
                    {log.oldValue && log.newValue && (
                      <div className="mt-2" style={{ fontSize: '0.8125rem', display: 'flex', gap: '0.5rem' }}>
                        <span style={{ textDecoration: 'line-through', color: 'var(--danger)' }}>{log.oldValue}</span>
                        <span>→</span>
                        <span style={{ color: 'var(--success)' }}>{log.newValue}</span>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
