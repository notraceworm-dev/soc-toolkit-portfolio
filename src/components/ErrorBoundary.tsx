import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/** Recoverable error panel: the rest of the static site keeps working after a reset. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Console only: the portfolio has no telemetry by design.
    console.error("Portfolio render error", error, info.componentStack);
  }

  private reset = () => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    if (this.state.error) {
      return (
        <div className="mx-auto max-w-[1400px] px-6 py-16">
          <div className="card border-sev-critical/60" role="alert">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 text-sev-high" size={22} aria-hidden="true" />
              <div>
                <h1 className="text-lg font-semibold">Something went wrong on this page</h1>
                <p className="mt-2 text-sm text-muted">
                  The error was contained so the rest of the site is unaffected. You can try
                  again, or return to the home page.
                </p>
                <p className="mt-3 break-all font-mono text-xs text-faint">
                  {this.state.error.message}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button type="button" className="btn btn-primary" onClick={this.reset}>
                    Try again
                  </button>
                  <a className="btn" href="#/" onClick={this.reset}>
                    Go to home
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
