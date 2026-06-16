import { AlertOctagon } from 'lucide-react';

export default function Placeholder({ title, description }) {
  return (
    <>
      <div className="page-header">
        <h1 className="page-title">{title}</h1>
      </div>
      
      <div className="card text-center" style={{ padding: '6rem 2rem' }}>
        <AlertOctagon size={48} className="text-muted mx-auto mb-4" />
        <h2 className="font-medium" style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>
          {title} is Under Construction
        </h2>
        <p className="text-muted max-w-md mx-auto">
          {description || 'This module is currently being developed and will be available in a future update.'}
        </p>
      </div>
    </>
  );
}
