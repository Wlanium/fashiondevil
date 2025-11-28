import Link from 'next/link';
import { editions } from '@/lib/editions';

const theme = editions.claude;

/**
 * Next.js 404 Not Found Page
 */
export default function NotFound() {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-8"
      style={{ background: theme.bg }}
    >
      <div className="text-center max-w-lg">
        {/* 404 Display */}
        <div
          className="text-9xl font-light mb-4 opacity-20"
          style={{ color: theme.accent }}
        >
          404
        </div>

        {/* Message */}
        <h1
          className="text-2xl font-light mb-4"
          style={{ color: theme.text }}
        >
          Seite nicht gefunden
        </h1>

        <p
          className="mb-8 text-sm"
          style={{ color: theme.muted }}
        >
          Die angeforderte Seite existiert nicht oder wurde verschoben.
        </p>

        {/* Back Home Button */}
        <Link
          href="/"
          className="inline-block px-8 py-3 text-sm tracking-[0.2em] uppercase font-light transition-all duration-300 hover:opacity-90"
          style={{ background: theme.accent, color: '#000' }}
        >
          Zur Startseite
        </Link>
      </div>
    </div>
  );
}
