import React from "react";

export class RootErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidMount() {
    const root = document.getElementById("root");
    if (root) root.dataset.hayselAppReady = "true";
  }

  componentDidCatch(error, info) {
    console.error("Haysel application render failed.", error, info);
  }

  render() {
    if (this.state.error) {
      const detail = String(this.state.error?.message || "Unknown rendering error.").slice(0, 500);
      return (
        <main className="app-fatal-error" role="alert">
          <span className="kicker">Haysel runtime</span>
          <h1>We couldn't load this site.</h1>
          <p>The application encountered a rendering error. Reload the page. If it continues, share the technical detail below.</p>
          <details>
            <summary>Technical detail</summary>
            <code>{detail}</code>
          </details>
          <button type="button" className="btn" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}
