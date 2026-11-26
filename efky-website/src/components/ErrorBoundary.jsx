import { Component } from 'react'

// Last line of defence: if something unexpected breaks, show a friendly screen instead of a blank page
export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.error('EFKY crashed:', error)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: '#080808',
          color: '#fff',
          fontFamily: 'Inter, Arial, sans-serif',
          textAlign: 'center',
          padding: '2rem',
        }}
      >
        <div>
          <h1 style={{ fontFamily: 'Anton, Arial, sans-serif', fontWeight: 400, fontSize: '2.5rem', margin: 0 }}>
            Something went wrong
          </h1>
          <p style={{ opacity: 0.6, margin: '0.75rem 0 1.5rem' }}>Please reload the page. Your cart and orders are safe.</p>
          <button
            onClick={() => window.location.assign('/')}
            style={{
              background: '#b7e11d',
              color: '#004d2a',
              border: 0,
              borderRadius: 999,
              padding: '0.85rem 1.75rem',
              fontWeight: 800,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            Reload
          </button>
        </div>
      </div>
    )
  }
}
