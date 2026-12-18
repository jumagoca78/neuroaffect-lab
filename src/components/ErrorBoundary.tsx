import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorId: string | null;
}

/**
 * Production React Error Boundary — prevents white-screen crashes and avoids
 * leaking internal stack traces to end users in production AWS deployments.
 */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorId: null };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {
      hasError: true,
      errorId: `ERR-${Date.now().toString(36).toUpperCase()}`,
    };
  }

  componentDidCatch(error: Error): void {
    if (import.meta.env.DEV) {
      console.error('[NeuroAffect ErrorBoundary]', error);
    }
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'grid',
            placeItems: 'center',
            padding: 24,
            background: 'var(--bg)',
            color: 'var(--text)',
          }}
        >
          <div
            style={{
              maxWidth: 480,
              padding: 24,
              borderRadius: 14,
              border: '1px solid var(--border-strong)',
              background: 'var(--surface)',
              textAlign: 'center',
            }}
          >
            <h2 style={{ marginBottom: 8 }}>NeuroAffect Lab — Safe Recovery</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 16 }}>
              An unexpected UI error was isolated to protect your session data (Ref:{' '}
              <code>{this.state.errorId}</code>).
            </p>
            <button className="accent-btn" onClick={this.handleReload}>
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
