'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { editions } from '@/lib/editions';

const theme = editions.claude;

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Next.js App Router Error Component
 *
 * This component is automatically shown when an error occurs in a route segment.
 * It provides a user-friendly error message and options to recover.
 */
export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Page error:', error);
  }, [error]);

  return (
    <div
      className="min-h-screen flex items-center justify-center p-8"
      style={{ background: theme.bg }}
    >
      <div className="text-center max-w-lg">
        {/* Error Icon */}
        <div
          className="text-8xl mb-6 opacity-80"
          style={{ color: theme.accent }}
        >
          {theme.symbol}
        </div>

        {/* Error Message */}
        <h1
          className="text-3xl font-light mb-4"
          style={{ color: theme.text }}
        >
          Ups, etwas ist schiefgelaufen
        </h1>

        <p
          className="mb-8 text-sm leading-relaxed"
          style={{ color: theme.muted }}
        >
          Ein unerwarteter Fehler ist aufgetreten. Keine Sorge, dein Warenkorb
          ist sicher. Bitte versuche es erneut oder kehre zur Startseite zurueck.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={reset}
            className="px-8 py-3 text-sm tracking-[0.2em] uppercase font-light transition-all duration-300 hover:opacity-90"
            style={{ background: theme.accent, color: '#000' }}
          >
            Erneut versuchen
          </button>

          <Link
            href="/"
            className="px-8 py-3 text-sm tracking-[0.2em] uppercase font-light border transition-all duration-300 hover:opacity-70"
            style={{ borderColor: theme.accent, color: theme.text }}
          >
            Zur Startseite
          </Link>
        </div>

        {/* Error Details (Development Only) */}
        {process.env.NODE_ENV === 'development' && (
          <details className="mt-8 text-left">
            <summary
              className="cursor-pointer text-xs uppercase tracking-wider mb-2"
              style={{ color: theme.muted }}
            >
              Technische Details
            </summary>
            <div
              className="p-4 border rounded text-xs font-mono overflow-auto max-h-48"
              style={{
                borderColor: `rgba(${theme.accentRgb}, 0.2)`,
                background: `rgba(${theme.accentRgb}, 0.05)`,
                color: theme.text,
              }}
            >
              <p className="font-bold mb-2">{error.name}: {error.message}</p>
              {error.digest && <p className="opacity-60">Digest: {error.digest}</p>}
              {error.stack && (
                <pre className="mt-2 whitespace-pre-wrap opacity-60">
                  {error.stack}
                </pre>
              )}
            </div>
          </details>
        )}
      </div>
    </div>
  );
}
