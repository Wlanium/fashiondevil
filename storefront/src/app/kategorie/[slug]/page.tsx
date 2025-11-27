'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ProductGrid } from '@/components/ProductGrid';
import { editions, getEditionFromCategory } from '@/lib/editions';

const editionKeys = ['all', 'claude', 'jana', 'uschi', 'danielle'] as const;

export default function CategoryPage() {
  const params = useParams();
  const categorySlug = params.slug as string;
  const theme = getEditionFromCategory(categorySlug);
  const categoryName = theme.name || categorySlug.charAt(0).toUpperCase() + categorySlug.slice(1);

  return (
    <div className="min-h-screen" style={{ background: theme.bg }}>
      <Header theme={theme} />

      {/* Hero Section */}
      <section className="relative pt-32 pb-16 px-8">
        <div className="max-w-7xl mx-auto text-center">
          <span
            className="text-xs tracking-[0.4em] uppercase font-light"
            style={{ color: theme.muted }}
          >
            Kategorie
          </span>
          <h1 className="mt-4 text-5xl md:text-6xl font-extralight">
            <span className="text-white">{theme.symbol} </span>
            <span style={{ color: theme.accent }}>{categoryName}</span>
          </h1>
          <p className="mt-6 text-lg font-light" style={{ color: theme.muted }}>
            {theme.tagline}
          </p>
        </div>
      </section>

      {/* Edition Selector */}
      <section className="relative z-10 py-8 px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap justify-center gap-4">
            {editionKeys.map((key) => {
              const ed = key === 'all' ? null : editions[key as keyof typeof editions];
              const isActive = categorySlug === key || (key === 'all' && !editionKeys.includes(categorySlug as typeof editionKeys[number]));
              const href = key === 'all' ? '/' : `/kategorie/${key}`;

              return (
                <Link
                  key={key}
                  href={href}
                  className="px-6 py-3 text-xs tracking-[0.2em] uppercase font-light transition-all duration-300"
                  style={{
                    background: isActive ? (ed?.accent || theme.accent) : 'transparent',
                    color: isActive ? '#0a0a0a' : (ed?.accent || theme.muted),
                    border: `1px solid ${ed?.accent || theme.accent}`,
                    opacity: isActive ? 1 : 0.6,
                  }}
                >
                  {key === 'all' ? 'Alle' : ed?.symbol} {key === 'all' ? '' : key.charAt(0).toUpperCase() + key.slice(1)}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="relative z-10 py-16 px-8">
        <div className="max-w-7xl mx-auto">
          <ProductGrid activeEdition={categorySlug} />
        </div>
      </section>

      <Footer theme={theme} />
    </div>
  );
}
