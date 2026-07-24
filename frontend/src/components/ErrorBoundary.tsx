import { ErrorBoundary as ReactErrorBoundary } from 'react-error-boundary';
import type { FallbackProps } from 'react-error-boundary';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import React from 'react';

function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div className="card text-center" style={{ margin: '2rem auto', maxWidth: '600px', padding: '3rem 2rem' }}>
      <div className="icon-wrapper" style={{ margin: '0 auto 1.5rem', background: 'rgba(255, 59, 48, 0.1)' }}>
        <AlertTriangle size={36} style={{ color: 'var(--red)' }} />
      </div>
      <h2 className="mb-2" style={{ color: 'var(--red)' }}>Something went wrong</h2>
      <p className="text-muted mb-6">The application encountered an unexpected error.</p>
      
      <div className="bg-dark p-4 rounded text-left mb-6" style={{ overflowX: 'auto', fontSize: '0.875rem' }}>
        <code style={{ color: 'var(--red)' }}>{(error as any).message}</code>
      </div>
      
      <button className="btn btn-primary flex items-center justify-center gap-2 mx-auto" onClick={resetErrorBoundary}>
        <RefreshCw size={18} /> Try Again
      </button>
    </div>
  );
}

export function ErrorBoundary({ children }: { children: React.ReactNode }) {
  return (
    <ReactErrorBoundary FallbackComponent={ErrorFallback} onReset={() => window.location.reload()}>
      {children}
    </ReactErrorBoundary>
  );
}
