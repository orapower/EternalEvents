import React from 'react';

interface State { hasError: boolean; message: string }

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(err: Error): State {
    return { hasError: true, message: err.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '32px', maxWidth: 600, margin: '60px auto', textAlign: 'center' }}>
          <h2 style={{ color: '#c92006' }}>Something went wrong</h2>
          <p style={{ color: '#666', marginTop: 8 }}>{this.state.message}</p>
          <button
            onClick={() => { this.setState({ hasError: false, message: '' }); window.location.href = '/'; }}
            style={{ marginTop: 20, padding: '8px 20px', background: '#c92006', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}
          >
            Go home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
