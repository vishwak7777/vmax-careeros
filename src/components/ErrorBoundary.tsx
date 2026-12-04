/**
 * Safe React Error Boundary preventing unhandled UI exceptions from crashing
 * the workspace or exposing stack traces / internal details to users.
 */
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Catches unexpected rendering errors in descendant components and renders
 * an accessible dark-glassmorphism recovery screen.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Intentionally omit raw error/stack exposure in UI
  }

  private handleReset = (): void => {
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main
          role="alert"
          className="min-h-screen flex items-center justify-center p-6 bg-slate-950 text-slate-100"
        >
          <div className="max-w-md w-full glass-card rounded-2xl p-6 space-y-4 border border-rose-500/35 text-center">
            <h1 className="text-xl font-extrabold text-white">CareerOS Recovery Mode</h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Something unexpected interrupted the workspace view. Your browser data remains safe
              and you can restore the session immediately.
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer"
            >
              Restore CareerOS Workspace
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
