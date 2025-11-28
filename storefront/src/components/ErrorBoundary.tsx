'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import Link from 'next/link';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Error Boundary Component
 *
 * Catches JavaScript errors anywhere in the child component tree,
 * logs those errors, and displays a fallback UI.
 */
export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    // In production, you would send this to an error tracking service
    // e.g., Sentry, LogRocket, etc.
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      // Custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="min-h-[400px] flex items-center justify-center p-8">
          <div className="text-center max-w-md">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-xl font-medium mb-2 text-gray-800">
              Etwas ist schiefgelaufen
            </h2>
            <p className="text-gray-600 mb-6 text-sm">
              Ein unerwarteter Fehler ist aufgetreten. Bitte versuche es erneut
              oder kehre zur Startseite zurueck.
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={this.handleReset}
                className="px-6 py-2 bg-amber-500 text-black text-sm font-medium rounded hover:bg-amber-400 transition-colors"
              >
                Erneut versuchen
              </button>
              <Link
                href="/"
                className="px-6 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded hover:bg-gray-50 transition-colors"
              >
                Zur Startseite
              </Link>
            </div>
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mt-6 text-left">
                <summary className="cursor-pointer text-sm text-gray-500">
                  Technische Details
                </summary>
                <pre className="mt-2 p-4 bg-gray-100 rounded text-xs overflow-auto">
                  {this.state.error.message}
                  {'\n\n'}
                  {this.state.error.stack}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Product-specific Error Boundary with themed fallback
 */
export function ProductErrorBoundary({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary
      fallback={
        <div className="p-4 border border-amber-500/30 rounded bg-amber-500/5 text-center">
          <p className="text-amber-600 text-sm">
            Produkt konnte nicht geladen werden
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 text-xs text-amber-500 hover:underline"
          >
            Seite neu laden
          </button>
        </div>
      }
    >
      {children}
    </ErrorBoundary>
  );
}

/**
 * Cart-specific Error Boundary
 */
export function CartErrorBoundary({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary
      fallback={
        <div className="p-6 text-center">
          <p className="text-gray-500 text-sm mb-4">
            Warenkorb konnte nicht geladen werden
          </p>
          <button
            onClick={() => {
              localStorage.removeItem('fashiondevil-checkout-token');
              window.location.reload();
            }}
            className="text-xs text-amber-500 hover:underline"
          >
            Warenkorb zuruecksetzen
          </button>
        </div>
      }
    >
      {children}
    </ErrorBoundary>
  );
}

export default ErrorBoundary;
