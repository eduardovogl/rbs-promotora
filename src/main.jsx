import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (this.state.error) {
      return React.createElement('div', { style: { padding: 40, color: 'red', fontFamily: 'monospace', background: '#111', minHeight: '100vh' } },
        React.createElement('h2', null, 'Erro no app:'),
        React.createElement('pre', { style: { whiteSpace: 'pre-wrap', marginTop: 10 } }, String(this.state.error)),
        React.createElement('pre', { style: { whiteSpace: 'pre-wrap', marginTop: 10, color: '#888' } }, this.state.error?.stack)
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  React.createElement(ErrorBoundary, null, React.createElement(App))
)
