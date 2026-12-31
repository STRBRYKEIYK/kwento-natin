import React from 'react';
import { Link } from 'react-router-dom';

export class ExperienceErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="ny27-fallback" role="alert">
          <p className="ny27-eyebrow">My Last 11:11, My First 12:00</p>
          <h1 className="ny27-heading">A quiet pause in the room.</h1>
          <p className="ny27-body">
            Something went softly wrong while opening this chapter. You can refresh this page or head back to our library.
          </p>
          <div className="ny27-fallback__actions">
            <button type="button" className="ny27-btn ny27-btn--gold" onClick={() => window.location.reload()}>
              Reload story
            </button>
            <Link className="ny27-btn ny27-btn--ghost" to="/">
              Back to library
            </Link>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
