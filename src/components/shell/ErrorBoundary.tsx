import React, { Component, ErrorInfo, ReactNode } from 'react';
import { RotateCcw, AlertTriangle, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Experiment Exception caught:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-card border border-border rounded-3xl p-8 space-y-6 shadow-xl">
            <div className="w-16 h-16 rounded-full bg-accent-pink/10 border border-accent-pink/20 flex items-center justify-center mx-auto text-accent-pink">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-extrabold text-foreground">Something unexpected happened</h2>
              <p className="text-xs text-text-secondary">
                This experiment encountered an isolated runtime error. Don't worry, the main platform is safe!
              </p>
            </div>

            {this.state.error && (
              <div className="p-3 rounded-xl bg-secondary font-mono text-[11px] text-text-muted text-left overflow-x-auto max-h-28 border border-border">
                {this.state.error.message}
              </div>
            )}

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={this.handleReset}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-accent-blue text-white text-xs font-bold shadow-md hover:scale-105 transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reload Experiment
              </button>
              <a
                href="/"
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-secondary text-foreground text-xs font-bold border border-border hover:bg-border transition-all"
              >
                <Home className="w-3.5 h-3.5" /> Return Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
