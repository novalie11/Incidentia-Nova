import { Component } from 'react';

/**
 * If one part of the site runs into an error, only that part is replaced by a short note with a «reload» button —
 * the rest of the site keeps working (without this, one error empties the whole page).
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(prev) {
    // a new element chosen: try again
    if (this.state.failed && prev.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }

  componentDidCatch(error, info) {
    // visible in the browser's console, for finding the cause later
    console.error('[Incidentia Nova]', this.props.name || '', error, info?.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    if (this.props.silent) return null;
    const no = (document.documentElement.lang || 'nb') !== 'en';
    return (
      <div className="error-note" role="alert">
        <p>{no ? 'Noe gikk galt her.' : 'Something went wrong here.'}</p>
        <button type="button" className="btn" onClick={() => window.location.reload()}>
          {no ? 'Last siden på nytt' : 'Reload the page'}
        </button>
      </div>
    );
  }
}
